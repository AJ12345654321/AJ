import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { io } from 'socket.io-client';
import MathQuestion from './MathQuestion.jsx';
import ScoreBoard from './ScoreBoard.jsx';

const SOCKET_URL = 'http://localhost:3001';
const WIN_SCORE = 10;

export default function GameRoom() {
  const navigate = useNavigate();
  const { roomCode } = useParams();
  const location = useLocation();

  const initState = location.state || {};

  const [players, setPlayers]         = useState(initState.players || []);
  const [scores, setScores]           = useState(initState.scores  || {});
  const [question, setQuestion]       = useState(initState.question || null);
  const [myId, setMyId]               = useState(initState.playerId || '');
  const [input, setInput]             = useState('');
  const [feedback, setFeedback]       = useState(null); // 'correct' | 'wrong' | null
  const [lastCorrect, setLastCorrect] = useState(null);
  const [gameOver, setGameOver]       = useState(null); // { winnerId, winnerName, scores }
  const [disconnected, setDisconnected] = useState(false);
  const [connected, setConnected]     = useState(false);
  const [particles, setParticles]     = useState([]);

  const socketRef  = useRef(null);
  const inputRef   = useRef(null);
  const feedbackTimer = useRef(null);

  const spawnParticles = () => {
    const colors = ['#facc15', '#a78bfa', '#34d399', '#f472b6', '#60a5fa'];
    setParticles(
      Array.from({ length: 16 }, (_, i) => ({
        id: Date.now() + i,
        color: colors[i % colors.length],
        tx: `${(Math.random() - 0.5) * 240}px`,
        ty: `${-(Math.random() * 200 + 40)}px`,
      }))
    );
    setTimeout(() => setParticles([]), 900);
  };

  // ── Socket setup ───────────────────────────────────────────────────────────
  useEffect(() => {
    const playerName = initState.playerName || 'Spieler';

    const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      setMyId(socket.id);
      setConnected(true);

      // If we navigated here fresh (e.g. page reload), try to rejoin
      // Otherwise trust the state passed from lobby
      if (!initState.playerId && roomCode) {
        socket.emit('join-room', { roomCode, playerName }, (res) => {
          if (res?.error) {
            // Room may have ended; go back to lobby
            navigate('/multiplayer');
          } else {
            if (res.players) setPlayers(res.players);
            if (res.scores)  setScores(res.scores);
          }
        });
      }
    });

    socket.on('connect_error', () => setConnected(false));

    socket.on('game-start', ({ players: p, scores: s, question: q }) => {
      setPlayers(p);
      setScores(s);
      setQuestion(q);
      setTimeout(() => inputRef.current?.focus(), 100);
    });

    socket.on('new-question', ({ question: q }) => {
      setQuestion(q);
      setInput('');
      setFeedback(null);
      setLastCorrect(null);
      setTimeout(() => inputRef.current?.focus(), 80);
    });

    socket.on('score-update', ({ scores: s, lastCorrectPlayer }) => {
      setScores(s);
      setLastCorrect(lastCorrectPlayer);
      // Clear the highlight after 1s
      setTimeout(() => setLastCorrect(null), 1000);
    });

    socket.on('wrong-answer', () => {
      setFeedback('wrong');
      clearTimeout(feedbackTimer.current);
      feedbackTimer.current = setTimeout(() => {
        setFeedback(null);
        setInput('');
        inputRef.current?.focus();
      }, 800);
    });

    socket.on('game-over', ({ winnerId, winnerName, scores: s }) => {
      setScores(s);
      setGameOver({ winnerId, winnerName, finalScores: s });
    });

    socket.on('opponent-disconnected', ({ playerName: pName }) => {
      setDisconnected(true);
    });

    // If initState.question was passed (from lobby navigate), set it
    if (initState.question) {
      setQuestion(initState.question);
      setTimeout(() => inputRef.current?.focus(), 100);
    }

    return () => {
      clearTimeout(feedbackTimer.current);
      socket.disconnect();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Submit answer ──────────────────────────────────────────────────────────
  const submitAnswer = useCallback(() => {
    if (!input.trim() || feedback || gameOver || disconnected) return;
    const socket = socketRef.current;
    if (!socket?.connected) return;

    socket.emit('answer', { roomCode, answer: input.trim() }, (res) => {
      if (res?.error) return;
      if (res?.correct) {
        setFeedback('correct');
        spawnParticles();
        clearTimeout(feedbackTimer.current);
        // 'new-question' event will reset input & feedback
      }
      // Wrong answer handled by 'wrong-answer' event from server
    });
  }, [input, feedback, gameOver, disconnected, roomCode]);

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') submitAnswer();
  };

  const numPadPress = (key) => {
    if (feedback || gameOver || disconnected) return;
    if (key === '⌫') {
      setInput((v) => v.slice(0, -1));
    } else if (key === 'Enter') {
      submitAnswer();
    } else {
      setInput((v) => v + key);
    }
  };

  // ── Disconnected screen ────────────────────────────────────────────────────
  if (disconnected) {
    return (
      <div className="gradient-bg math-bg min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <div className="text-7xl mb-4">👻</div>
        <h2 className="text-3xl font-black mb-3 text-white">Gegner hat das Spiel verlassen</h2>
        <p className="text-white/50 mb-8 max-w-sm">
          Dein Gegner hat die Verbindung getrennt. Das Spiel ist beendet.
        </p>
        <div className="flex gap-4 flex-wrap justify-center">
          <button onClick={() => navigate('/multiplayer')} className="btn-primary text-lg py-4 px-8">
            Neues Spiel
          </button>
          <button onClick={() => navigate('/')} className="btn-secondary text-lg py-4 px-8">
            Startseite
          </button>
        </div>
      </div>
    );
  }

  // ── Game over screen ───────────────────────────────────────────────────────
  if (gameOver) {
    const iWon = gameOver.winnerId === (socketRef.current?.id || myId);
    return (
      <div className="gradient-bg math-bg min-h-screen flex flex-col items-center justify-center px-4 text-center">
        <div className="text-7xl mb-4 animate-bounce-in">{iWon ? '🏆' : '😔'}</div>
        <h2 className={`text-4xl font-black mb-2 ${iWon ? 'text-yellow-400' : 'text-white'}`}>
          {iWon ? 'Du hast gewonnen!' : `${gameOver.winnerName} hat gewonnen!`}
        </h2>
        <p className="text-white/50 mb-8">
          {iWon ? 'Glückwunsch! Du hast das Duell gewonnen!' : 'Nächstes Mal klappt\'s bestimmt!'}
        </p>

        {/* Final scores */}
        <div className="card mb-8 w-full max-w-sm">
          <h3 className="text-white/50 text-sm font-medium mb-4 text-center">Endstand</h3>
          <div className="space-y-3">
            {players.map((p) => {
              const s = gameOver.finalScores?.[p.id] ?? 0;
              const isWinner = p.id === gameOver.winnerId;
              return (
                <div
                  key={p.id}
                  className={`flex items-center justify-between rounded-xl px-4 py-3 ${
                    isWinner ? 'bg-yellow-400/10 border border-yellow-400/40' : 'bg-white/5'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    {isWinner && <span>👑</span>}
                    <span className="font-bold">{p.name}</span>
                    {p.id === (socketRef.current?.id || myId) && (
                      <span className="text-xs text-white/30">(Du)</span>
                    )}
                  </div>
                  <span className={`text-2xl font-black ${isWinner ? 'text-yellow-400' : 'text-white/60'}`}>
                    {s}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex gap-4 flex-wrap justify-center">
          <button onClick={() => navigate('/multiplayer')} className="btn-primary text-lg py-4 px-8">
            Nochmal spielen
          </button>
          <button onClick={() => navigate('/')} className="btn-secondary text-lg py-4 px-8">
            Startseite
          </button>
        </div>
      </div>
    );
  }

  // ── Main game UI ───────────────────────────────────────────────────────────
  const me = players.find((p) => p.id === (socketRef.current?.id || myId));

  return (
    <div className="gradient-bg math-bg min-h-screen flex flex-col px-4 py-6">
      {/* Header */}
      <div className="max-w-2xl mx-auto w-full flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
          <span className="text-white/40 text-xs">
            {connected ? 'Verbunden' : 'Verbinde…'}
          </span>
        </div>
        <span className="font-mono text-white/30 text-sm bg-white/5 px-3 py-1 rounded-full">
          Raum: {roomCode}
        </span>
      </div>

      {/* Score board */}
      <div className="max-w-2xl mx-auto w-full mb-6">
        <ScoreBoard
          players={players}
          scores={scores}
          myId={socketRef.current?.id || myId}
          lastCorrect={lastCorrect}
          maxScore={WIN_SCORE}
        />
      </div>

      {/* VS divider */}
      <div className="flex items-center justify-center mb-6 text-white/20 font-black text-sm tracking-widest">
        — VS —
      </div>

      {/* Question card */}
      <div className="max-w-2xl mx-auto w-full flex-1 flex flex-col items-center">
        <div className={`card w-full relative text-center py-10 mb-6 transition-all duration-300 ${
          feedback === 'correct' ? 'border-green-400/60 bg-green-500/10' :
          feedback === 'wrong'   ? 'border-red-400/60   bg-red-500/10 animate-shake' : ''
        }`}>
          {/* Particles */}
          {particles.map((p) => (
            <div
              key={p.id}
              className="particle"
              style={{ '--tx': p.tx, '--ty': p.ty, background: p.color, left: '50%', top: '40%' }}
            />
          ))}

          {question ? (
            <MathQuestion
              question={question.question}
              isFraction={question.isFraction}
              className="my-2"
            />
          ) : (
            <div className="text-white/30 text-xl animate-pulse">Lade Frage…</div>
          )}

          {/* Feedback */}
          {feedback === 'correct' && (
            <p className="mt-4 text-green-400 font-bold text-xl animate-bounce-in">✓ Richtig! Punkt für dich!</p>
          )}
          {feedback === 'wrong' && (
            <p className="mt-4 text-red-400 font-bold text-xl">✗ Falsch! Versuch's nochmal.</p>
          )}
        </div>

        {/* Answer input */}
        <div className="w-full flex gap-3 mb-4 max-w-xl">
          <input
            ref={inputRef}
            type="text"
            inputMode="decimal"
            placeholder={question?.isFraction ? 'z.B. 3/4 oder 0.75' : 'Deine Antwort…'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={!!feedback || !!gameOver || disconnected}
            className={`input-field text-2xl font-bold text-center flex-1 transition-all duration-200 ${
              feedback === 'correct' ? 'answer-correct' :
              feedback === 'wrong'   ? 'answer-wrong'   : ''
            }`}
          />
          <button
            onClick={submitAnswer}
            disabled={!!feedback || !input.trim() || !!gameOver || disconnected}
            className="btn-primary text-xl py-3 px-6 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ✓
          </button>
        </div>

        {/* Number pad */}
        <div className="w-full max-w-xl grid grid-cols-3 gap-2 mb-4">
          {['7','8','9','4','5','6','1','2','3','.','0','⌫'].map((key) => (
            <button
              key={key}
              onClick={() => numPadPress(key)}
              disabled={!!feedback || !!gameOver || disconnected}
              className="bg-white/5 hover:bg-white/15 border border-white/10 rounded-xl py-3 text-lg font-bold transition-all active:scale-95 disabled:opacity-30"
            >
              {key}
            </button>
          ))}
        </div>

        <p className="text-white/20 text-xs text-center mt-2">
          Schneller als dein Gegner antworten = Punkt! 🏆
        </p>
      </div>
    </div>
  );
}
