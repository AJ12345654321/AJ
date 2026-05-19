import React from 'react';
import { useNavigate } from 'react-router-dom';

const MATH_SYMBOLS = ['+', '−', '×', '÷', '=', '%', '∑', 'π', '√', '²', '³', '∞'];

function FloatingSymbol({ symbol, style }) {
  return (
    <span
      className="absolute select-none pointer-events-none text-white/10 font-bold animate-pulse"
      style={style}
    >
      {symbol}
    </span>
  );
}

export default function Home() {
  const navigate = useNavigate();

  const symbols = React.useMemo(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      symbol: MATH_SYMBOLS[i % MATH_SYMBOLS.length],
      style: {
        left: `${Math.random() * 95}%`,
        top: `${Math.random() * 95}%`,
        fontSize: `${Math.random() * 2 + 1}rem`,
        animationDelay: `${Math.random() * 3}s`,
        animationDuration: `${Math.random() * 2 + 2}s`,
      },
    })), []
  );

  return (
    <div className="min-h-screen gradient-bg math-bg relative overflow-hidden flex flex-col items-center justify-center px-4">
      {/* Floating math symbols */}
      {symbols.map((s) => (
        <FloatingSymbol key={s.id} symbol={s.symbol} style={s.style} />
      ))}

      {/* Glowing orbs */}
      <div className="absolute top-1/4 -left-20 w-64 h-64 bg-purple-600/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-80 h-80 bg-indigo-600/20 rounded-full blur-3xl pointer-events-none" />

      {/* Hero content */}
      <div className="relative z-10 text-center max-w-2xl mx-auto animate-fade-in">
        {/* Logo */}
        <div className="mb-6 inline-flex items-center justify-center w-24 h-24 rounded-3xl bg-gradient-to-br from-yellow-400 to-orange-500 shadow-2xl shadow-yellow-400/30 text-5xl">
          🧮
        </div>

        <h1 className="text-5xl sm:text-7xl font-black mb-4 bg-gradient-to-r from-yellow-400 via-orange-300 to-yellow-400 bg-clip-text text-transparent leading-tight">
          MatheDuell
        </h1>

        <p className="text-xl sm:text-2xl text-white/70 mb-3 font-medium">
          Mathe lernen &amp; gegen Freunde spielen
        </p>

        <p className="text-white/40 text-sm mb-12">
          Addition · Subtraktion · Multiplikation · Division · Brüche
        </p>

        {/* Main action buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
          <button
            onClick={() => navigate('/learn')}
            className="group relative btn-primary text-lg py-5 px-10 rounded-2xl flex items-center justify-center gap-3 min-w-[200px]"
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">📚</span>
            <span>Lernen</span>
            <span className="text-xs opacity-60 font-normal">Übungsaufgaben</span>
          </button>

          <button
            onClick={() => navigate('/multiplayer')}
            className="group relative bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-lg py-5 px-10 rounded-2xl flex items-center justify-center gap-3 min-w-[200px] transition-all duration-200 active:scale-95 shadow-lg hover:shadow-purple-500/30 focus:outline-none focus:ring-2 focus:ring-purple-400 focus:ring-offset-2 focus:ring-offset-slate-900"
          >
            <span className="text-2xl group-hover:scale-110 transition-transform">⚔️</span>
            <span>Mehrspieler Duell</span>
            <span className="text-xs opacity-70 font-normal">Gegen Freunde</span>
          </button>
        </div>

        {/* Feature badges */}
        <div className="flex flex-wrap justify-center gap-3">
          {[
            { icon: '🎯', text: '3 Schwierigkeitsstufen' },
            { icon: '🏆', text: 'Erster zu 10 Punkten gewinnt' },
            { icon: '⚡', text: 'Echtzeit-Duell' },
            { icon: '📱', text: 'Mobilfreundlich' },
          ].map(({ icon, text }) => (
            <span
              key={text}
              className="inline-flex items-center gap-2 bg-white/5 border border-white/10 rounded-full px-4 py-2 text-sm text-white/60"
            >
              <span>{icon}</span>
              {text}
            </span>
          ))}
        </div>
      </div>

      {/* Footer */}
      <p className="absolute bottom-6 text-white/20 text-xs">
        MatheDuell v1.0 – Viel Spaß beim Lernen!
      </p>
    </div>
  );
}
