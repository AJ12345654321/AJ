import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:3001';

export default function MultiplayerLobby() {
  const navigate    = useNavigate();
  const [tab, setTab]           = useState('create'); // 'create' | 'join'
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [status, setStatus]     = useState('idle'); // 'idle' | 'waiting' | 'error'
  const [errorMsg, setErrorMsg] = useState('');
  const [createdCode, setCreatedCode] = useState('');
  const socketRef = useRef(null);

  useEffect(() => {
    return () => { socketRef.current?.disconnect(); };
  }, []);

  const connectSocket = () => {
    if (socketRef.current?.connected) return socketRef.current;
    const s = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
    socketRef.current = s;
    return s;
  };

  const handleCreate = () => {
    const name = playerName.trim();
    if (!name) { setErrorMsg('Bitte einen Namen eingeben.'); return; }
    setErrorMsg('');
    setStatus('waiting');
    const s = connectSocket();

    s.emit('create-room', { playerName: name }, (res) => {
      if (res.error) { setErrorMsg(res.error); setStatus('idle'); return; }
      setCreatedCode(res.roomCode);

      s.on('game-start', (data) => {
        navigate(`/game/${res.roomCode}`, {
          state: { socket: null, playerName: name, playerId: res.playerId, players: data.players, scores: data.scores, question: data.question, socketId: s.id },
        });
        sessionStorage.setItem('mathduell_room', JSON.stringify({
          roomCode: res.roomCode, playerName: name, playerId: res.playerId,
        }));
      });
    });
  };

  const handleJoin = () => {
    const name = playerName.trim();
    const code = roomCode.trim().toUpperCase();
    if (!name) { setErrorMsg('Bitte einen Namen eingeben.'); return; }
    if (!code || code.length < 4) { setErrorMsg('Bitte einen gültigen Raumcode eingeben.'); return; }
    setErrorMsg('');
    setStatus('waiting');
    const s = connectSocket();

    s.emit('join-room', { playerName: name, roomCode: code }, (res) => {
      if (res.error) { setErrorMsg(res.error); setStatus('idle'); return; }
      sessionStorage.setItem('mathduell_room', JSON.stringify({
        roomCode: code, playerName: name, playerId: res.playerId,
      }));
      navigate(`/game/${code}`, {
        state: { playerName: name, playerId: res.playerId, players: res.players, scores: res.scores, question: null, socketId: s.id },
      });
    });
  };

  const copyCode = () => {
    if (createdCode) navigator.clipboard.writeText(createdCode).catch(() => {});
  };

  return (
    <div className="gradient-bg math-bg min-h-screen flex flex-col items-center justify-center p-6">
      <button onClick={() => navigate('/')} className="absolute top-6 left-6 btn-secondary text-sm py-2 px-4">
        ← Zurück
      </button>

      <div className="text-5xl mb-4">⚔️</div>
      <h1 className="text-4xl font-black text-white mb-2">Mehrspieler Duell</h1>
      <p className="text-white/50 mb-8">Spiele gegen einen Freund in Echtzeit</p>

      <div className="card w-full max-w-md">
        {/* Tabs */}
        <div className="flex mb-6 bg-white/5 rounded-xl p-1">
          {[['create', 'Raum erstellen'], ['join', 'Raum beitreten']].map(([id, label]) => (
            <button
              key={id}
              onClick={() => { setTab(id); setErrorMsg(''); setStatus('idle'); setCreatedCode(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                tab === id ? 'bg-purple-600 text-white shadow' : 'text-white/50 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Name input (shared) */}
        <label className="block text-white/60 text-sm mb-1">Dein Name</label>
        <input
          type="text"
          maxLength={20}
          placeholder="z.B. Alex"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
          className="input-field mb-4"
          disabled={status === 'waiting'}
        />

        {/* Create tab */}
        {tab === 'create' && (
          <>
            {status === 'waiting' && createdCode ? (
              <div className="text-center py-4">
                <p className="text-white/60 text-sm mb-3">Dein Raumcode – teile ihn mit deinem Gegner:</p>
                <div className="flex items-center justify-center gap-3 mb-4">
                  <span className="text-4xl font-black tracking-widest text-yellow-400 bg-yellow-400/10 border border-yellow-400/30 rounded-xl px-6 py-3">
                    {createdCode}
                  </span>
                  <button onClick={copyCode} className="btn-secondary text-sm py-2 px-3" title="Kopieren">
                    📋
                  </button>
                </div>
                <div className="flex items-center justify-center gap-2 text-white/40 text-sm">
                  <div className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
                  Warte auf Gegner…
                </div>
              </div>
            ) : (
              <button
                onClick={handleCreate}
                disabled={status === 'waiting'}
                className="btn-primary w-full text-lg py-4 disabled:opacity-50"
              >
                {status === 'waiting' ? 'Erstelle Raum…' : 'Raum erstellen'}
              </button>
            )}
          </>
        )}

        {/* Join tab */}
        {tab === 'join' && (
          <>
            <label className="block text-white/60 text-sm mb-1">Raumcode</label>
            <input
              type="text"
              maxLength={6}
              placeholder="z.B. AB3X7K"
              value={roomCode}
              onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && handleJoin()}
              className="input-field mb-4 text-center text-2xl font-bold tracking-widest uppercase"
              disabled={status === 'waiting'}
            />
            <button
              onClick={handleJoin}
              disabled={status === 'waiting'}
              className="btn-primary w-full text-lg py-4 disabled:opacity-50"
            >
              {status === 'waiting' ? 'Beitreten…' : 'Beitreten'}
            </button>
          </>
        )}

        {/* Error */}
        {errorMsg && (
          <div className="mt-4 bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm text-center">
            {errorMsg}
          </div>
        )}
      </div>

      {/* How it works */}
      <div className="mt-8 w-full max-w-md">
        <p className="text-white/30 text-xs text-center mb-3">So funktioniert's</p>
        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            { step: '1', text: 'Raum erstellen & Code teilen' },
            { step: '2', text: 'Gegner tritt mit Code bei' },
            { step: '3', text: 'Wer antwortet schneller gewinnt!' },
          ].map(({ step, text }) => (
            <div key={step} className="card py-3 text-xs text-white/50">
              <div className="text-lg font-black text-purple-400 mb-1">{step}</div>
              {text}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
