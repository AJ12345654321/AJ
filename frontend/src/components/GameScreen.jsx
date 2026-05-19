import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSocket } from '../socket.js';

const SHOP_ITEMS = [
  { id: 'multiplier-2', name: '×2 Multiplikator', cost: 500,  emoji: '⚡', description: 'Verdiene doppelt',     minMultiplier: 2 },
  { id: 'multiplier-3', name: '×3 Multiplikator', cost: 2500, emoji: '🔥', description: 'Verdiene dreifach',    minMultiplier: 3 },
  { id: 'multiplier-5', name: '×5 Multiplikator', cost: 8000, emoji: '💫', description: 'Verdiene 5× so viel', minMultiplier: 5 },
  { id: 'streak-saver', name: 'Streak-Schutz',    cost: 750,  emoji: '🛡️', description: 'Schützt Streak einmal' },
  { id: 'shield',       name: 'Verlust-Schutz',   cost: 1200, emoji: '🔰', description: 'Verhindert Verlust einmal' },
];

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

function formatCoins(n) {
  return new Intl.NumberFormat('de-DE').format(n);
}

function CoinFly({ amount, key: _k }) {
  return (
    <span
      className="absolute font-black text-lg pointer-events-none coin-fly"
      style={{
        color: amount > 0 ? '#fbbf24' : '#ef4444',
        top: '0',
        right: '0',
        zIndex: 50,
        whiteSpace: 'nowrap',
      }}
    >
      {amount > 0 ? `+${formatCoins(amount)}` : formatCoins(amount)} 💰
    </span>
  );
}

export default function GameScreen() {
  const { roomCode } = useParams();
  const navigate = useNavigate();

  // Game state
  const [coins, setCoins] = useState(0);
  const [multiplier, setMultiplier] = useState(1);
  const [streak, setStreak] = useState(0);
  const [streakSaverCount, setStreakSaverCount] = useState(0);
  const [shieldActive, setShieldActive] = useState(false);
  const [leaderboard, setLeaderboard] = useState([]);
  const [question, setQuestion] = useState(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [isHost, setIsHost] = useState(false);
  const [playerName, setPlayerName] = useState('');

  // UI state
  const [selectedOption, setSelectedOption] = useState(null);
  const [answerResult, setAnswerResult] = useState(null); // { correct, coinsChange }
  const [waitingForNext, setWaitingForNext] = useState(false);
  const [activeTab, setActiveTab] = useState('question'); // 'question' | 'shop' | 'leaderboard'
  const [coinFlies, setCoinFlies] = useState([]);
  const [coinAnimKey, setCoinAnimKey] = useState(0);
  const [shopError, setShopError] = useState('');
  const [shopSuccess, setShopSuccess] = useState('');
  const [disconnected, setDisconnected] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [endData, setEndData] = useState(null);

  const socketRef = useRef(null);
  const coinRef = useRef(coins);
  coinRef.current = coins;

  const addCoinFly = useCallback((amount) => {
    const id = Date.now() + Math.random();
    setCoinFlies(prev => [...prev, { id, amount }]);
    setTimeout(() => setCoinFlies(prev => prev.filter(f => f.id !== id)), 1000);
  }, []);

  useEffect(() => {
    const raw = sessionStorage.getItem('gameState');
    if (!raw) { navigate('/'); return; }
    const state = JSON.parse(raw);
    if (state.roomCode !== roomCode) { navigate('/'); return; }

    setIsHost(state.isHost);
    setPlayerName(state.playerName);

    const socket = getSocket();
    socketRef.current = socket;

    // Check if we have a first question from WaitingRoom
    if (!state.isHost) {
      const firstQRaw = sessionStorage.getItem('firstQuestion');
      if (firstQRaw) {
        try {
          const firstQ = JSON.parse(firstQRaw);
          setQuestion(firstQ.question);
          setQuestionIndex(firstQ.questionIndex || 0);
          sessionStorage.removeItem('firstQuestion');
        } catch (_) {}
      }
    }

    const onAnswerResult = (data) => {
      const { correct, coinsChange, newCoins, newStreak, newMultiplier, nextQuestion } = data;
      setCoins(newCoins);
      setStreak(newStreak);
      setMultiplier(newMultiplier);
      setAnswerResult({ correct, coinsChange });
      addCoinFly(coinsChange);
      setCoinAnimKey(k => k + 1);

      setTimeout(() => {
        setAnswerResult(null);
        setSelectedOption(null);
        setWaitingForNext(false);
        if (nextQuestion) {
          setQuestion(nextQuestion.question);
          setQuestionIndex(nextQuestion.questionIndex);
        }
      }, 900);
    };

    const onLeaderboard = ({ leaderboard: lb }) => {
      setLeaderboard(lb);
    };

    const onItemPurchased = (data) => {
      setCoins(data.newCoins);
      setMultiplier(data.newMultiplier);
      setStreakSaverCount(data.streakSaverCount);
      setShieldActive(data.shieldActive);
      setShopSuccess(`${data.item.emoji} ${data.item.name} gekauft!`);
      setShopError('');
      setTimeout(() => setShopSuccess(''), 2000);
    };

    const onItemError = ({ error }) => {
      setShopError(error);
      setTimeout(() => setShopError(''), 2500);
    };

    const onGameOver = (data) => {
      setGameEnded(true);
      setEndData(data);
      sessionStorage.setItem('gameOver', JSON.stringify(data));
      setTimeout(() => navigate(`/results/${roomCode}`), 2000);
    };

    const onHostLeft = () => {
      setDisconnected(true);
    };

    const onDisconnect = () => {
      setDisconnected(true);
    };

    socket.on('answer-result', onAnswerResult);
    socket.on('leaderboard-update', onLeaderboard);
    socket.on('item-purchased', onItemPurchased);
    socket.on('item-error', onItemError);
    socket.on('game-over', onGameOver);
    socket.on('host-left', onHostLeft);
    socket.on('disconnect', onDisconnect);

    return () => {
      socket.off('answer-result', onAnswerResult);
      socket.off('leaderboard-update', onLeaderboard);
      socket.off('item-purchased', onItemPurchased);
      socket.off('item-error', onItemError);
      socket.off('game-over', onGameOver);
      socket.off('host-left', onHostLeft);
      socket.off('disconnect', onDisconnect);
    };
  }, [roomCode, navigate, addCoinFly]);

  const submitAnswer = (optionIndex) => {
    if (waitingForNext || selectedOption !== null || isHost || !question) return;
    setSelectedOption(optionIndex);
    setWaitingForNext(true);
    const socket = socketRef.current;
    if (socket) {
      socket.emit('submit-answer', { roomCode, questionIndex, optionIndex });
    }
  };

  const buyItem = (itemId) => {
    const socket = socketRef.current;
    if (socket) {
      socket.emit('buy-item', { roomCode, itemId });
    }
  };

  const endGame = () => {
    const socket = socketRef.current;
    if (socket) {
      socket.emit('end-game', { roomCode });
    }
  };

  // Helper: get option button class/style
  const getOptionStyle = (idx) => {
    if (selectedOption === null || answerResult === null) {
      return {
        base: 'answer-btn',
        style: {},
      };
    }
    if (idx === selectedOption) {
      if (answerResult.correct) {
        return { base: 'answer-btn correct', style: {} };
      } else {
        return { base: 'answer-btn wrong', style: {} };
      }
    }
    // Show correct answer when wrong
    if (!answerResult.correct && question && idx === question.correctIndex) {
      return { base: 'answer-btn correct', style: {} };
    }
    return { base: 'answer-btn disabled-btn', style: { opacity: 0.4 } };
  };

  // Leaderboard panel
  const LeaderboardPanel = () => (
    <div className="h-full flex flex-col">
      <h3 className="text-sm font-black uppercase tracking-widest mb-3" style={{ color: 'rgba(255,255,255,0.4)' }}>
        Bestenliste
      </h3>
      {leaderboard.length === 0 ? (
        <p className="text-sm text-center mt-4" style={{ color: 'rgba(255,255,255,0.3)' }}>Noch keine Daten</p>
      ) : (
        <ul className="space-y-1.5 overflow-y-auto flex-1">
          {leaderboard.slice(0, 8).map((entry, idx) => {
            const isMe = entry.name === playerName;
            const medals = ['🥇', '🥈', '🥉'];
            return (
              <li
                key={entry.socketId || idx}
                className="leaderboard-row flex items-center gap-2 rounded-xl py-2 px-3"
                style={{
                  background: isMe ? 'rgba(251,191,36,0.1)' : 'rgba(255,255,255,0.04)',
                  border: isMe ? '1px solid rgba(251,191,36,0.3)' : '1px solid transparent',
                }}
              >
                <span className="text-base w-6 text-center">{medals[idx] || `${idx + 1}.`}</span>
                <span className="flex-1 font-semibold text-sm text-white truncate">{entry.name}</span>
                <div className="text-right">
                  <div className="font-black text-sm" style={{ color: '#fbbf24' }}>
                    {formatCoins(entry.coins)}
                  </div>
                  {entry.multiplier > 1 && (
                    <div className="text-xs" style={{ color: '#a78bfa' }}>×{entry.multiplier}</div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  // Shop panel
  const ShopPanel = () => (
    <div className="h-full flex flex-col">
      <h3 className="text-sm font-black uppercase tracking-widest mb-3" style={{ color: 'rgba(255,255,255,0.4)' }}>
        Shop
      </h3>
      {shopError && (
        <div className="mb-2 text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(239,68,68,0.15)', color: '#fca5a5' }}>
          {shopError}
        </div>
      )}
      {shopSuccess && (
        <div className="mb-2 text-xs px-3 py-2 rounded-lg" style={{ background: 'rgba(16,185,129,0.15)', color: '#6ee7b7' }}>
          {shopSuccess}
        </div>
      )}
      <ul className="space-y-2 overflow-y-auto flex-1">
        {SHOP_ITEMS.map(item => {
          const cantAfford = coins < item.cost;
          const alreadyHas = item.minMultiplier && multiplier >= item.minMultiplier;
          const disabled = cantAfford || alreadyHas;
          return (
            <li key={item.id}>
              <button
                onClick={() => !disabled && buyItem(item.id)}
                disabled={disabled}
                className="btn-shop w-full text-left rounded-xl py-2 px-3"
                style={alreadyHas ? { opacity: 0.35 } : cantAfford ? { opacity: 0.5 } : {}}
              >
                <div className="flex items-center gap-2">
                  <span className="text-xl">{item.emoji}</span>
                  <div className="flex-1 min-w-0">
                    <div className="text-xs font-bold text-white truncate">{item.name}</div>
                    <div className="text-xs truncate" style={{ color: 'rgba(255,255,255,0.45)' }}>{item.description}</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-xs font-black" style={{ color: alreadyHas ? '#6b7280' : cantAfford ? '#9ca3af' : '#fbbf24' }}>
                      {alreadyHas ? '✓' : `${formatCoins(item.cost)} 💰`}
                    </div>
                  </div>
                </div>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );

  // Question panel
  const QuestionPanel = () => (
    <div className="flex flex-col h-full">
      {/* Question text */}
      <div className="flex-1 flex items-center justify-center mb-4">
        <div className="text-center">
          {question ? (
            <>
              <p className="text-sm font-medium mb-2" style={{ color: 'rgba(255,255,255,0.4)' }}>
                Frage #{questionIndex + 1}
              </p>
              <p className="text-4xl sm:text-5xl font-black text-white leading-tight">
                {question.question}
              </p>
              {/* Streak indicator */}
              {streak >= 3 && (
                <p className="mt-2 text-sm font-bold" style={{ color: '#fbbf24' }}>
                  {streak >= 7 ? '🔥 +100% Bonus!' : '🔥 +50% Bonus!'}
                </p>
              )}
            </>
          ) : (
            <p className="text-xl" style={{ color: 'rgba(255,255,255,0.3)' }}>Lade Frage...</p>
          )}
        </div>
      </div>

      {/* Answer result feedback */}
      {answerResult && (
        <div
          className="text-center text-xl font-black mb-3 animate-bounce-in"
          style={{ color: answerResult.correct ? '#10b981' : '#ef4444' }}
        >
          {answerResult.correct
            ? `✓ Richtig! +${formatCoins(answerResult.coinsChange)} 💰`
            : answerResult.coinsChange < 0
              ? `✗ Falsch! ${formatCoins(answerResult.coinsChange)} 💰`
              : '✗ Falsch! (Geschützt)'}
        </div>
      )}

      {/* Options */}
      {question && (
        <div className="grid grid-cols-2 gap-2">
          {question.options.map((opt, idx) => {
            const { base, style } = getOptionStyle(idx);
            return (
              <button
                key={idx}
                className={base}
                style={style}
                onClick={() => submitAnswer(idx)}
                disabled={waitingForNext && selectedOption !== idx}
              >
                <span className="inline-block w-7 h-7 rounded-lg text-center text-sm font-black mr-2 align-middle"
                      style={{ background: 'rgba(255,255,255,0.12)', lineHeight: '1.75rem' }}>
                  {OPTION_LABELS[idx]}
                </span>
                {opt}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );

  // Host view
  const HostView = () => (
    <div className="flex flex-col h-full items-center justify-center gap-6 text-center">
      <div className="text-5xl">👑</div>
      <div>
        <p className="text-2xl font-black text-white mb-1">Host-Ansicht</p>
        <p style={{ color: 'rgba(255,255,255,0.4)' }}>Das Spiel läuft! Spieler antworten gerade.</p>
      </div>
      <div className="w-full max-w-xs">
        <LeaderboardPanel />
      </div>
      <button onClick={endGame} className="btn-danger mt-4 px-8 py-3 text-lg font-black rounded-xl">
        🛑 Spiel beenden
      </button>
    </div>
  );

  // Disconnection / game ended overlay
  if (disconnected) {
    return (
      <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: 'rgba(10,10,20,0.97)' }}>
        <div className="text-center">
          <div className="text-6xl mb-4">📡</div>
          <h2 className="text-2xl font-black text-white mb-2">Verbindung verloren</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)' }} className="mb-6">Die Verbindung wurde unterbrochen.</p>
          <button onClick={() => navigate('/')} className="btn-primary">Zur Startseite</button>
        </div>
      </div>
    );
  }

  if (gameEnded) {
    return (
      <div className="fixed inset-0 flex items-center justify-center z-50" style={{ background: 'rgba(10,10,20,0.97)' }}>
        <div className="text-center animate-bounce-in">
          <div className="text-6xl mb-4">🏆</div>
          <h2 className="text-3xl font-black text-white mb-2">Spiel vorbei!</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)' }}>Weiterleitung zu den Ergebnissen...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0a0a14' }}>
      {/* Top bar */}
      <div
        className="flex items-center gap-3 px-4 py-3 shrink-0"
        style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}
      >
        {/* Coins */}
        <div className="relative flex items-center gap-1.5">
          <span className="text-xl">💰</span>
          <span
            key={coinAnimKey}
            className="font-black text-xl animate-pulse-scale"
            style={{ color: '#fbbf24', textShadow: '0 0 15px rgba(251,191,36,0.5)' }}
          >
            {formatCoins(coins)}
          </span>
          {/* Coin fly animations */}
          <div className="relative">
            {coinFlies.map(f => <CoinFly key={f.id} amount={f.amount} />)}
          </div>
        </div>

        {/* Multiplier */}
        {multiplier > 1 && (
          <span
            className="text-sm font-black px-2 py-1 rounded-lg"
            style={{ background: 'rgba(124,58,237,0.2)', color: '#c4b5fd', border: '1px solid rgba(124,58,237,0.4)' }}
          >
            ×{multiplier}
          </span>
        )}

        {/* Streak */}
        {streak > 0 && (
          <span
            className="text-sm font-black px-2 py-1 rounded-lg"
            style={{ background: streak >= 7 ? 'rgba(251,191,36,0.2)' : 'rgba(239,68,68,0.15)', color: streak >= 7 ? '#fbbf24' : '#fca5a5' }}
          >
            🔥 {streak}
          </span>
        )}

        {/* Power-ups */}
        {streakSaverCount > 0 && (
          <span className="text-sm px-2 py-1 rounded-lg" style={{ background: 'rgba(16,185,129,0.1)', color: '#6ee7b7' }}>
            🛡️ ×{streakSaverCount}
          </span>
        )}
        {shieldActive && (
          <span className="text-sm px-2 py-1 rounded-lg" style={{ background: 'rgba(16,185,129,0.1)', color: '#6ee7b7' }}>
            🔰
          </span>
        )}

        <div className="ml-auto">
          <span className="text-xs font-mono" style={{ color: 'rgba(255,255,255,0.3)' }}>{roomCode}</span>
        </div>
      </div>

      {/* Desktop layout: 3 columns */}
      <div className="hidden md:flex flex-1 overflow-hidden gap-0">
        {/* Shop column */}
        {!isHost && (
          <div
            className="w-64 shrink-0 p-4 overflow-y-auto"
            style={{ background: 'rgba(124,58,237,0.05)', borderRight: '1px solid rgba(255,255,255,0.06)' }}
          >
            <ShopPanel />
          </div>
        )}

        {/* Main column */}
        <div className="flex-1 p-6 overflow-y-auto">
          {isHost ? <HostView /> : <QuestionPanel />}
        </div>

        {/* Leaderboard column */}
        <div
          className="w-64 shrink-0 p-4 overflow-y-auto"
          style={{ background: 'rgba(255,255,255,0.02)', borderLeft: '1px solid rgba(255,255,255,0.06)' }}
        >
          <LeaderboardPanel />
        </div>
      </div>

      {/* Mobile layout */}
      <div className="flex md:hidden flex-col flex-1 overflow-hidden">
        {/* Tab bar */}
        <div
          className="flex shrink-0"
          style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}
        >
          {(!isHost ? ['question', 'shop', 'leaderboard'] : ['leaderboard']).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className="flex-1 py-3 text-sm font-bold transition-all"
              style={{
                color: activeTab === tab ? '#fbbf24' : 'rgba(255,255,255,0.4)',
                borderBottom: activeTab === tab ? '2px solid #fbbf24' : '2px solid transparent',
              }}
            >
              {tab === 'question' ? '❓ Frage' : tab === 'shop' ? '🛒 Shop' : '🏆 Rangliste'}
            </button>
          ))}
        </div>

        {/* Mobile tab content */}
        <div className="flex-1 overflow-y-auto p-4">
          {isHost ? (
            <HostView />
          ) : activeTab === 'question' ? (
            <QuestionPanel />
          ) : activeTab === 'shop' ? (
            <ShopPanel />
          ) : (
            <LeaderboardPanel />
          )}
        </div>
      </div>
    </div>
  );
}
