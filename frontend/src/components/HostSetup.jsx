import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSocket } from '../socket.js';

const DIFFICULTIES = [
  { id: 'easy',   label: 'Leicht',  desc: '+/−  bis 10',         emoji: '🟢', color: '#10b981' },
  { id: 'medium', label: 'Mittel',  desc: '+/−/×  bis 50',       emoji: '🟡', color: '#fbbf24' },
  { id: 'hard',   label: 'Schwer',  desc: 'Alle Ops + Brüche',   emoji: '🔴', color: '#ef4444' },
];

export default function HostSetup() {
  const navigate = useNavigate();
  const [hostName, setHostName] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleCreate = () => {
    const name = hostName.trim();
    if (!name) { setError('Bitte gib deinen Namen ein.'); return; }
    setError('');
    setLoading(true);

    const socket = getSocket();
    socket.emit('create-game', { playerName: name, difficulty }, (res) => {
      setLoading(false);
      if (res.error) {
        setError(res.error);
        return;
      }
      // Store host state
      sessionStorage.setItem('gameState', JSON.stringify({
        roomCode: res.roomCode,
        playerName: name,
        playerId: res.playerId,
        isHost: true,
      }));
      navigate(`/waiting/${res.roomCode}`);
    });
  };

  return (
    <div className="min-h-screen math-bg flex flex-col items-center justify-center px-4 py-10" style={{ background: '#0a0a14' }}>
      {/* Back button */}
      <button
        onClick={() => navigate('/')}
        className="absolute top-6 left-6 btn-secondary text-sm py-2 px-4"
      >
        ← Zurück
      </button>

      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">👑</div>
          <h1 className="text-4xl font-black text-white mb-2">Spiel erstellen</h1>
          <p style={{ color: 'rgba(255,255,255,0.45)' }}>Erstelle einen Raum und lade Freunde ein</p>
        </div>

        <div className="card" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          {/* Host name */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2" style={{ color: 'rgba(255,255,255,0.6)' }}>
              Dein Name
            </label>
            <input
              type="text"
              className="input-field text-lg font-bold"
              placeholder="z.B. Alex"
              maxLength={20}
              value={hostName}
              onChange={e => setHostName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreate()}
              autoFocus
            />
          </div>

          {/* Difficulty selection */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-3" style={{ color: 'rgba(255,255,255,0.6)' }}>
              Schwierigkeitsgrad
            </label>
            <div className="grid grid-cols-3 gap-2">
              {DIFFICULTIES.map(d => (
                <button
                  key={d.id}
                  onClick={() => setDifficulty(d.id)}
                  className="rounded-xl py-3 px-2 text-center transition-all duration-150 border-2 cursor-pointer"
                  style={{
                    background: difficulty === d.id ? `${d.color}22` : 'rgba(255,255,255,0.04)',
                    borderColor: difficulty === d.id ? d.color : 'rgba(255,255,255,0.1)',
                    boxShadow: difficulty === d.id ? `0 0 20px ${d.color}33` : 'none',
                  }}
                >
                  <div className="text-2xl mb-1">{d.emoji}</div>
                  <div className="text-sm font-bold text-white">{d.label}</div>
                  <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>{d.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 rounded-xl py-3 px-4 text-sm font-medium" style={{ background: 'rgba(239,68,68,0.15)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.3)' }}>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleCreate}
            disabled={loading}
            className="btn-primary w-full text-xl py-4 font-black rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? '⏳ Erstelle Raum...' : '🚀 Spiel erstellen'}
          </button>
        </div>
      </div>
    </div>
  );
}
