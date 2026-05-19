import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { getSocket } from '../socket.js';

const DIFF_LABELS = { easy: 'Leicht 🟢', medium: 'Mittel 🟡', hard: 'Schwer 🔴' };

export default function WaitingRoom() {
  const { roomCode } = useParams();
  const navigate = useNavigate();
  const [players, setPlayers] = useState([]);
  const [isHost, setIsHost] = useState(false);
  const [playerName, setPlayerName] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [starting, setStarting] = useState(false);
  const [disconnected, setDisconnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    const raw = sessionStorage.getItem('gameState');
    if (!raw) { navigate('/'); return; }
    const state = JSON.parse(raw);
    if (state.roomCode !== roomCode) { navigate('/'); return; }

    setIsHost(state.isHost);
    setPlayerName(state.playerName);

    const socket = getSocket();
    socketRef.current = socket;

    // If host, also add themselves to display
    if (state.isHost) {
      setPlayers([{ id: socket.id, name: state.playerName, isHost: true }]);
    }

    // Listen for player list updates
    const onPlayerJoined = ({ players: list }) => {
      setPlayers(list.map(p => ({ ...p })));
    };
    const onPlayerLeft = ({ players: list }) => {
      setPlayers(list.map(p => ({ ...p })));
    };
    const onGameStarted = (data) => {
      // Store first question if player
      if (!state.isHost && data.question) {
        sessionStorage.setItem('firstQuestion', JSON.stringify(data));
      }
      navigate(`/game/${roomCode}`);
    };
    const onHostLeft = () => {
      setDisconnected(true);
    };
    const onDisconnect = () => {
      setDisconnected(true);
    };

    socket.on('player-joined', onPlayerJoined);
    socket.on('player-left', onPlayerLeft);
    socket.on('game-started', onGameStarted);
    socket.on('host-left', onHostLeft);
    socket.on('disconnect', onDisconnect);

    // If joining as player, request current list (server already sent callback list on join)
    // The player list was already set in sessionStorage by JoinGame on success callback
    if (!state.isHost) {
      const joinData = sessionStorage.getItem('joinPlayers');
      if (joinData) {
        try {
          const list = JSON.parse(joinData);
          setPlayers(list);
        } catch (_) {}
      }
    }

    return () => {
      socket.off('player-joined', onPlayerJoined);
      socket.off('player-left', onPlayerLeft);
      socket.off('game-started', onGameStarted);
      socket.off('host-left', onHostLeft);
      socket.off('disconnect', onDisconnect);
    };
  }, [roomCode, navigate]);

  const handleStart = () => {
    if (players.length < 1) return;
    setStarting(true);
    const socket = socketRef.current;
    if (socket) socket.emit('start-game', { roomCode });
  };

  const copyCode = () => {
    navigator.clipboard?.writeText(roomCode).catch(() => {});
  };

  if (disconnected) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: '#0a0a14' }}>
        <div className="text-center">
          <div className="text-6xl mb-4">😢</div>
          <h2 className="text-2xl font-black text-white mb-3">Verbindung verloren</h2>
          <p style={{ color: 'rgba(255,255,255,0.5)' }} className="mb-6">
            {isHost ? 'Verbindung unterbrochen.' : 'Der Host hat das Spiel verlassen.'}
          </p>
          <button onClick={() => navigate('/')} className="btn-primary">Zurück zur Startseite</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen math-bg flex flex-col items-center justify-center px-4 py-10" style={{ background: '#0a0a14' }}>
      {/* Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-96 h-96 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(124,58,237,0.08)' }} />

      <div className="relative z-10 w-full max-w-lg animate-fade-in">
        {/* Room code card */}
        <div
          className="rounded-3xl p-8 mb-6 text-center cursor-pointer select-none"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)' }}
          onClick={copyCode}
          title="Klicken zum Kopieren"
        >
          <p className="text-sm font-semibold mb-2 uppercase tracking-widest" style={{ color: 'rgba(255,255,255,0.4)' }}>
            Raumcode
          </p>
          <div
            className="text-6xl sm:text-7xl font-black tracking-widest mb-2"
            style={{
              background: 'linear-gradient(135deg, #fbbf24, #fde68a)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 0 20px rgba(251,191,36,0.5))',
            }}
          >
            {roomCode}
          </div>
          <p className="text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>Tippen zum Kopieren</p>
        </div>

        {/* Host info */}
        {isHost && (
          <div className="flex items-center justify-center gap-3 mb-5">
            <span className="text-sm font-medium px-3 py-1 rounded-full" style={{ background: 'rgba(251,191,36,0.15)', color: '#fbbf24', border: '1px solid rgba(251,191,36,0.3)' }}>
              👑 Du bist der Host
            </span>
            <span className="text-sm font-medium px-3 py-1 rounded-full" style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.5)', border: '1px solid rgba(255,255,255,0.1)' }}>
              {DIFF_LABELS[difficulty] || difficulty}
            </span>
          </div>
        )}

        {/* Players list */}
        <div className="card mb-6" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-black text-white">Spieler</h2>
            <span className="text-sm font-bold px-3 py-1 rounded-full" style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981' }}>
              {players.length} / 30
            </span>
          </div>
          {players.length === 0 ? (
            <p className="text-center py-6 text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Warte auf Spieler...
            </p>
          ) : (
            <ul className="space-y-2 max-h-64 overflow-y-auto">
              {players.map((p, idx) => (
                <li key={p.id || idx} className="flex items-center gap-3 rounded-xl py-2 px-3" style={{ background: 'rgba(255,255,255,0.04)' }}>
                  <span className="text-lg">{idx === 0 && isHost ? '👑' : '👤'}</span>
                  <span className="font-semibold text-white flex-1">{p.name}</span>
                  {p.name === playerName && (
                    <span className="text-xs" style={{ color: 'rgba(255,255,255,0.35)' }}>Du</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Actions */}
        {isHost ? (
          <button
            onClick={handleStart}
            disabled={players.length < 1 || starting}
            className="btn-primary w-full text-xl py-5 font-black rounded-2xl disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {starting ? '⏳ Starte...' : players.length < 1 ? '⏳ Warte auf Spieler...' : '🚀 Spiel starten'}
          </button>
        ) : (
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-3">
              <div className="w-2 h-2 rounded-full animate-ping" style={{ background: '#10b981' }} />
              <p className="text-lg font-semibold" style={{ color: 'rgba(255,255,255,0.6)' }}>
                Warte auf Host...
              </p>
            </div>
            <p className="text-sm" style={{ color: 'rgba(255,255,255,0.3)' }}>
              Das Spiel beginnt, sobald der Host startet.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
