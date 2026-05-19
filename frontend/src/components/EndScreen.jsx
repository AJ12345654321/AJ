import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSocket } from '../socket.js';

function formatCoins(n) {
  return new Intl.NumberFormat('de-DE').format(n);
}

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function Confetti() {
  const pieces = React.useMemo(() => {
    const colors = ['#fbbf24', '#10b981', '#ef4444', '#7c3aed', '#3b82f6', '#ec4899', '#f97316'];
    return Array.from({ length: 80 }, (_, i) => ({
      id: i,
      color: colors[i % colors.length],
      left: `${randomInt(0, 100)}%`,
      delay: `${randomInt(0, 2000)}ms`,
      duration: `${randomInt(2000, 4000)}ms`,
      size: randomInt(6, 14),
      shape: i % 3 === 0 ? 'circle' : i % 3 === 1 ? 'square' : 'rect',
    }));
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
      {pieces.map(p => (
        <div
          key={p.id}
          className="confetti-piece"
          style={{
            left: p.left,
            top: '-20px',
            background: p.color,
            width: p.shape === 'rect' ? `${p.size * 2}px` : `${p.size}px`,
            height: `${p.size}px`,
            borderRadius: p.shape === 'circle' ? '50%' : p.shape === 'rect' ? '2px' : '1px',
            animationDelay: p.delay,
            animationDuration: p.duration,
          }}
        />
      ))}
    </div>
  );
}

const PODIUM_EMOJI = ['🥇', '🥈', '🥉'];
const PODIUM_HEIGHTS = ['h-32', 'h-20', 'h-16'];
const PODIUM_COLORS = [
  { bg: 'rgba(251,191,36,0.15)', border: 'rgba(251,191,36,0.5)', text: '#fbbf24' },
  { bg: 'rgba(156,163,175,0.1)', border: 'rgba(156,163,175,0.4)', text: '#d1d5db' },
  { bg: 'rgba(180,83,9,0.1)',    border: 'rgba(180,83,9,0.4)',    text: '#d97706' },
];

export default function EndScreen() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const [leaderboard, setLeaderboard] = useState([]);
  const [stats, setStats] = useState(null);
  const [playerName, setPlayerName] = useState('');
  const [loaded, setLoaded] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    const raw = sessionStorage.getItem('gameState');
    if (raw) {
      try { setPlayerName(JSON.parse(raw).playerName || ''); } catch (_) {}
    }

    // Try to get data from sessionStorage first
    const savedData = sessionStorage.getItem('gameOver');
    if (savedData) {
      try {
        const data = JSON.parse(savedData);
        setLeaderboard(data.leaderboard || []);
        setStats(data.stats || null);
        setLoaded(true);
        return;
      } catch (_) {}
    }

    // Otherwise listen for game-over via socket
    const socket = getSocket();
    socketRef.current = socket;

    const onGameOver = (data) => {
      setLeaderboard(data.leaderboard || []);
      setStats(data.stats || null);
      setLoaded(true);
    };

    socket.on('game-over', onGameOver);
    return () => {
      socket.off('game-over', onGameOver);
    };
  }, []);

  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  const myEntry = leaderboard.find(e => e.name === playerName);
  const myRank = leaderboard.findIndex(e => e.name === playerName) + 1;

  // Stats computation
  const mostCorrect = leaderboard.length > 0
    ? leaderboard.reduce((best, e) => (!best || (e.correctCount || 0) > (best.correctCount || 0)) ? e : best, null)
    : null;
  const highestStreak = leaderboard.length > 0
    ? leaderboard.reduce((best, e) => (!best || (e.maxStreak || 0) > (best.maxStreak || 0)) ? e : best, null)
    : null;

  return (
    <div className="min-h-screen flex flex-col items-center justify-start pb-12 px-4 pt-8 relative overflow-x-hidden" style={{ background: '#0a0a14' }}>
      {loaded && <Confetti />}

      <div className="relative z-10 w-full max-w-2xl animate-fade-in">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="text-7xl mb-3 animate-bounce-in">🏆</div>
          <h1 className="text-5xl font-black mb-2" style={{ color: '#fbbf24', filter: 'drop-shadow(0 0 20px rgba(251,191,36,0.5))' }}>
            Spiel beendet!
          </h1>
          {myEntry && (
            <p className="text-lg" style={{ color: 'rgba(255,255,255,0.6)' }}>
              Du bist auf Platz <span className="font-black text-white">{myRank}</span> mit{' '}
              <span className="font-black" style={{ color: '#fbbf24' }}>{formatCoins(myEntry.coins)} Münzen</span>
            </p>
          )}
        </div>

        {/* Podium */}
        {top3.length > 0 && (
          <div className="flex items-end justify-center gap-3 mb-10">
            {/* Reorder: 2nd, 1st, 3rd */}
            {[top3[1], top3[0], top3[2]].map((entry, displayIdx) => {
              if (!entry) return <div key={displayIdx} className="w-24" />;
              const rankIdx = displayIdx === 0 ? 1 : displayIdx === 1 ? 0 : 2;
              const colors = PODIUM_COLORS[rankIdx];
              const isMe = entry.name === playerName;
              return (
                <div key={entry.name} className="flex flex-col items-center" style={{ width: '5.5rem' }}>
                  <div className="text-2xl mb-1">{PODIUM_EMOJI[rankIdx]}</div>
                  <div
                    className="font-black text-sm text-center mb-1 truncate w-full text-center"
                    style={{ color: colors.text, maxWidth: '5rem' }}
                  >
                    {entry.name}
                    {isMe && ' 👈'}
                  </div>
                  <div className="text-xs text-center font-bold mb-2" style={{ color: 'rgba(255,255,255,0.5)' }}>
                    {formatCoins(entry.coins)} 💰
                  </div>
                  <div
                    className={`w-full rounded-t-xl ${PODIUM_HEIGHTS[rankIdx]} flex items-end justify-center pb-2`}
                    style={{ background: colors.bg, border: `2px solid ${colors.border}`, borderBottom: 'none' }}
                  >
                    <span className="text-2xl">{PODIUM_EMOJI[rankIdx]}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Full leaderboard */}
        <div className="card mb-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <h2 className="text-lg font-black text-white mb-4">Alle Spieler</h2>
          <ul className="space-y-2">
            {leaderboard.map((entry, idx) => {
              const isMe = entry.name === playerName;
              return (
                <li
                  key={entry.socketId || idx}
                  className="flex items-center gap-3 rounded-xl py-3 px-4"
                  style={{
                    background: isMe ? 'rgba(251,191,36,0.08)' : 'rgba(255,255,255,0.03)',
                    border: isMe ? '1px solid rgba(251,191,36,0.25)' : '1px solid rgba(255,255,255,0.05)',
                  }}
                >
                  <span className="text-base font-black w-8 text-center" style={{ color: idx < 3 ? PODIUM_COLORS[idx].text : 'rgba(255,255,255,0.4)' }}>
                    {idx < 3 ? PODIUM_EMOJI[idx] : `${idx + 1}.`}
                  </span>
                  <span className="flex-1 font-bold text-white">{entry.name}{isMe && ' 👈'}</span>
                  <div className="text-right">
                    <div className="font-black" style={{ color: '#fbbf24' }}>{formatCoins(entry.coins)} 💰</div>
                    <div className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>
                      ✓ {entry.correctCount || 0} · 🔥 Max {entry.maxStreak || 0}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Fun stats */}
        {(mostCorrect || highestStreak) && (
          <div className="grid grid-cols-2 gap-4 mb-8">
            {mostCorrect && mostCorrect.correctCount > 0 && (
              <div className="card text-center" style={{ background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.2)' }}>
                <div className="text-2xl mb-1">🎯</div>
                <div className="text-sm font-bold" style={{ color: '#10b981' }}>Meiste Richtige</div>
                <div className="text-lg font-black text-white">{mostCorrect.name}</div>
                <div className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>{mostCorrect.correctCount} richtig</div>
              </div>
            )}
            {highestStreak && highestStreak.maxStreak > 0 && (
              <div className="card text-center" style={{ background: 'rgba(251,191,36,0.07)', border: '1px solid rgba(251,191,36,0.2)' }}>
                <div className="text-2xl mb-1">🔥</div>
                <div className="text-sm font-bold" style={{ color: '#fbbf24' }}>Bester Streak</div>
                <div className="text-lg font-black text-white">{highestStreak.name}</div>
                <div className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>{highestStreak.maxStreak} in Folge</div>
              </div>
            )}
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <button
            onClick={() => { sessionStorage.clear(); navigate('/'); }}
            className="btn-primary text-xl py-4 px-10 font-black rounded-2xl"
          >
            🏠 Neues Spiel
          </button>
          <button
            onClick={() => { sessionStorage.clear(); navigate('/learn'); }}
            className="btn-secondary text-xl py-4 px-10 font-bold rounded-2xl"
          >
            📚 Solo üben
          </button>
        </div>
      </div>
    </div>
  );
}
