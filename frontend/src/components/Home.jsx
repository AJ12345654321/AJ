import React from 'react';
import { useNavigate } from 'react-router-dom';

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen math-bg relative overflow-hidden flex flex-col items-center justify-center px-4" style={{ background: '#0a0a14' }}>
      {/* Glowing orbs */}
      <div className="absolute top-1/4 -left-20 w-72 h-72 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(124,58,237,0.15)' }} />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(79,70,229,0.12)' }} />
      <div className="absolute top-3/4 left-1/3 w-64 h-64 rounded-full blur-3xl pointer-events-none" style={{ background: 'rgba(251,191,36,0.06)' }} />

      {/* Hero content */}
      <div className="relative z-10 text-center max-w-2xl mx-auto animate-fade-in">
        {/* Logo icon */}
        <div className="mb-6 inline-flex items-center justify-center w-24 h-24 rounded-3xl text-5xl shadow-2xl"
             style={{ background: 'linear-gradient(135deg, #fbbf24, #f59e0b)', boxShadow: '0 0 60px rgba(251,191,36,0.4)' }}>
          🧮
        </div>

        <h1
          className="text-6xl sm:text-8xl font-black mb-4 leading-tight"
          style={{
            background: 'linear-gradient(135deg, #fbbf24, #fde68a, #fbbf24)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            textShadow: 'none',
            filter: 'drop-shadow(0 0 30px rgba(251,191,36,0.5))',
          }}
        >
          MatheDuell
        </h1>

        <p className="text-xl sm:text-2xl mb-2 font-semibold" style={{ color: 'rgba(255,255,255,0.7)' }}>
          Mathe lernen &amp; gegen Freunde spielen
        </p>
        <p className="text-sm mb-12" style={{ color: 'rgba(255,255,255,0.35)' }}>
          Münzen verdienen · Shop &amp; Upgrades · Live-Bestenliste
        </p>

        {/* Main action buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
          <button
            onClick={() => navigate('/host')}
            className="group btn-primary text-xl py-5 px-10 rounded-2xl font-black flex items-center justify-center gap-3 min-w-[220px]"
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">👑</span>
            Spiel erstellen
          </button>

          <button
            onClick={() => navigate('/join')}
            className="group text-xl py-5 px-10 rounded-2xl font-black flex items-center justify-center gap-3 min-w-[220px] transition-all duration-200 active:scale-95 border-2"
            style={{
              background: 'rgba(124,58,237,0.2)',
              borderColor: 'rgba(124,58,237,0.6)',
              color: '#c4b5fd',
              boxShadow: '0 0 20px rgba(124,58,237,0.2)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = 'rgba(124,58,237,0.35)';
              e.currentTarget.style.boxShadow = '0 0 40px rgba(124,58,237,0.4)';
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = 'rgba(124,58,237,0.2)';
              e.currentTarget.style.boxShadow = '0 0 20px rgba(124,58,237,0.2)';
            }}
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">🎮</span>
            Spiel beitreten
          </button>
        </div>

        {/* Feature badges */}
        <div className="flex flex-wrap justify-center gap-3 mb-8">
          {[
            { icon: '📊', text: 'Live-Bestenliste' },
            { icon: '🛒', text: 'Shop & Upgrades' },
            { icon: '👥', text: 'Bis zu 30 Spieler' },
          ].map(({ icon, text }) => (
            <span
              key={text}
              className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium border"
              style={{
                background: 'rgba(255,255,255,0.04)',
                borderColor: 'rgba(255,255,255,0.1)',
                color: 'rgba(255,255,255,0.55)',
              }}
            >
              <span>{icon}</span>
              {text}
            </span>
          ))}
        </div>

        {/* Learn button */}
        <button
          onClick={() => navigate('/learn')}
          className="group text-base py-4 px-8 rounded-2xl font-bold flex items-center justify-center gap-2 mx-auto transition-all duration-200 hover:scale-105 active:scale-95 border-2"
          style={{
            background: 'rgba(16,185,129,0.12)',
            borderColor: 'rgba(16,185,129,0.4)',
            color: '#6ee7b7',
            boxShadow: '0 0 20px rgba(16,185,129,0.12)',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = 'rgba(16,185,129,0.22)';
            e.currentTarget.style.boxShadow = '0 0 35px rgba(16,185,129,0.3)';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = 'rgba(16,185,129,0.12)';
            e.currentTarget.style.boxShadow = '0 0 20px rgba(16,185,129,0.12)';
          }}
        >
          <span className="text-xl group-hover:scale-110 transition-transform">📚</span>
          Solo lernen – Karteikarten &amp; Quiz
        </button>
      </div>

      <p className="absolute bottom-5 text-xs" style={{ color: 'rgba(255,255,255,0.15)' }}>
        MatheDuell – Viel Spaß!
      </p>
    </div>
  );
}
