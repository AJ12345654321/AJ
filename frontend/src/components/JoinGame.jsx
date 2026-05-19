import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getSocket } from '../socket.js';

export default function JoinGame() {
  const navigate = useNavigate();
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleJoin = () => {
    const name = playerName.trim();
    const code = roomCode.trim().toUpperCase();
    if (!name) { setError('Bitte gib deinen Namen ein.'); return; }
    if (!code || code.length < 4) { setError('Bitte gib einen gültigen Raumcode ein.'); return; }
    setError('');
    setLoading(true);

    const socket = getSocket();
    socket.emit('join-game', { roomCode: code, playerName: name }, (res) => {
      setLoading(false);
      if (!res.success) {
        setError(res.error || 'Beitritt fehlgeschlagen.');
        return;
      }
      sessionStorage.setItem('gameState', JSON.stringify({
        roomCode: code,
        playerName: name,
        playerId: socket.id,
        isHost: false,
      }));
      navigate(`/waiting/${code}`);
    });
  };

  return (
    <div className="min-h-screen math-bg flex flex-col items-center justify-center px-4 py-10" style={{ background: '#0a0a14' }}>
      <button
        onClick={() => navigate('/')}
        className="absolute top-6 left-6 btn-secondary text-sm py-2 px-4"
      >
        ← Zurück
      </button>

      <div className="w-full max-w-md animate-fade-in">
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">🎮</div>
          <h1 className="text-4xl font-black text-white mb-2">Spiel beitreten</h1>
          <p style={{ color: 'rgba(255,255,255,0.45)' }}>Tritt einem laufenden Spiel bei</p>
        </div>

        <div className="card" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          {/* Player name */}
          <div className="mb-5">
            <label className="block text-sm font-semibold mb-2" style={{ color: 'rgba(255,255,255,0.6)' }}>
              Dein Name
            </label>
            <input
              type="text"
              className="input-field text-lg font-bold"
              placeholder="z.B. Maria"
              maxLength={20}
              value={playerName}
              onChange={e => setPlayerName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
              autoFocus
            />
          </div>

          {/* Room code */}
          <div className="mb-6">
            <label className="block text-sm font-semibold mb-2" style={{ color: 'rgba(255,255,255,0.6)' }}>
              Raumcode
            </label>
            <input
              type="text"
              className="input-field text-3xl font-black text-center tracking-widest uppercase"
              placeholder="ABCD12"
              maxLength={8}
              value={roomCode}
              onChange={e => setRoomCode(e.target.value.toUpperCase())}
              onKeyDown={e => e.key === 'Enter' && handleJoin()}
            />
          </div>

          {/* Error */}
          {error && (
            <div className="mb-4 rounded-xl py-3 px-4 text-sm font-medium" style={{ background: 'rgba(239,68,68,0.15)', color: '#fca5a5', border: '1px solid rgba(239,68,68,0.3)' }}>
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            onClick={handleJoin}
            disabled={loading}
            className="w-full text-xl py-4 font-black rounded-xl transition-all duration-200 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            style={{
              background: loading ? 'rgba(124,58,237,0.4)' : 'linear-gradient(135deg, #7c3aed, #6d28d9)',
              color: '#fff',
              boxShadow: loading ? 'none' : '0 0 30px rgba(124,58,237,0.4)',
            }}
          >
            {loading ? '⏳ Beitreten...' : '🚀 Beitreten'}
          </button>
        </div>

        <p className="text-center mt-6 text-sm" style={{ color: 'rgba(255,255,255,0.25)' }}>
          Kein Raum? <button onClick={() => navigate('/host')} className="underline hover:opacity-70" style={{ color: 'rgba(251,191,36,0.7)' }}>Erstelle selbst eines</button>
        </p>
      </div>
    </div>
  );
}
