import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import MathQuestion from './MathQuestion.jsx';

const DIFFICULTIES = [
  { id: 'easy',   label: 'Leicht',  desc: '+/−  bis 10',   emoji: '🟢', color: 'green'  },
  { id: 'medium', label: 'Mittel',  desc: '+/−/×  bis 50', emoji: '🟡', color: 'yellow' },
  { id: 'hard',   label: 'Schwer',  desc: 'Alle Ops + Brüche', emoji: '🔴', color: 'red' },
];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
function lcm(a, b)  { return (a * b) / gcd(a, b); }

function generateQuestion(difficulty) {
  const ops = ['+', '-', '*', '/'];
  let allowedOps, range;
  if (difficulty === 'easy')        { allowedOps = ['+', '-'];         range = { min: 1, max: 10 }; }
  else if (difficulty === 'medium') { allowedOps = ['+', '-', '*'];    range = { min: 1, max: 50 }; }
  else                              { allowedOps = ops;                range = { min: 1, max: 100 }; }

  const op = allowedOps[Math.floor(Math.random() * allowedOps.length)];
  let a, b, answer, question;

  switch (op) {
    case '+':
      a = randomInt(range.min, range.max); b = randomInt(range.min, range.max);
      answer = a + b; question = `${a} + ${b}`; break;
    case '-':
      a = randomInt(range.min, range.max); b = randomInt(range.min, a);
      answer = a - b; question = `${a} − ${b}`; break;
    case '*':
      a = randomInt(1, difficulty === 'hard' ? 20 : 12);
      b = randomInt(1, difficulty === 'hard' ? 20 : 12);
      answer = a * b; question = `${a} × ${b}`; break;
    case '/': {
      const useFraction = difficulty === 'hard' && Math.random() < 0.3;
      if (useFraction) {
        const dens = [2, 3, 4, 5, 6, 8, 10];
        const d1 = dens[Math.floor(Math.random() * dens.length)];
        const d2 = dens[Math.floor(Math.random() * dens.length)];
        const n1 = randomInt(1, d1 - 1); const n2 = randomInt(1, d2 - 1);
        const l = lcm(d1, d2);
        const num = (n1 * (l / d1)) + (n2 * (l / d2));
        const g = gcd(num, l);
        const sn = num / g; const sd = l / g;
        answer = sd === 1 ? sn : parseFloat((sn / sd).toFixed(4));
        const displayAnswer = sd === 1 ? `${sn}` : `${sn}/${sd}`;
        return { question: `${n1}/${d1} + ${n2}/${d2}`, answer, displayAnswer, isFraction: true };
      }
      b = randomInt(1, difficulty === 'hard' ? 20 : 12);
      a = b * randomInt(1, 10);
      answer = a / b; question = `${a} ÷ ${b}`; break;
    }
    default:
      a = randomInt(1, 10); b = randomInt(1, 10); answer = a + b; question = `${a} + ${b}`;
  }
  return { question, answer, displayAnswer: String(answer), isFraction: false };
}

const MAX_LIVES = 3;
const POINTS_TO_WIN = 20;

export default function LearningMode() {
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState(null);
  const [currentQ, setCurrentQ] = useState(null);
  const [input, setInput]         = useState('');
  const [feedback, setFeedback]   = useState(null); // 'correct' | 'wrong' | null
  const [score, setScore]         = useState(0);
  const [streak, setStreak]       = useState(0);
  const [lives, setLives]         = useState(MAX_LIVES);
  const [gameOver, setGameOver]   = useState(false);
  const [won, setWon]             = useState(false);
  const [particles, setParticles] = useState([]);
  const inputRef = useRef(null);

  const nextQuestion = useCallback((diff) => {
    setCurrentQ(generateQuestion(diff || difficulty));
    setInput('');
    setFeedback(null);
    setTimeout(() => inputRef.current?.focus(), 50);
  }, [difficulty]);

  useEffect(() => {
    if (difficulty) nextQuestion(difficulty);
  }, [difficulty]); // eslint-disable-line

  const spawnParticles = () => {
    const colors = ['#facc15', '#a78bfa', '#34d399', '#f472b6', '#60a5fa'];
    setParticles(
      Array.from({ length: 12 }, (_, i) => ({
        id: Date.now() + i,
        color: colors[i % colors.length],
        tx: `${randomInt(-120, 120)}px`,
        ty: `${randomInt(-150, -30)}px`,
      }))
    );
    setTimeout(() => setParticles([]), 900);
  };

  const submit = () => {
    if (!currentQ || feedback || !input.trim()) return;
    const val = parseFloat(input.replace(',', '.'));
    let correct = false;
    if (currentQ.isFraction) {
      if (input.includes('/')) {
        const [n, d] = input.split('/').map(Number);
        if (!isNaN(n) && !isNaN(d) && d !== 0) correct = Math.abs(n / d - currentQ.answer) < 0.0001;
      } else {
        correct = Math.abs(val - currentQ.answer) < 0.0001;
      }
    } else {
      correct = val === currentQ.answer;
    }

    if (correct) {
      setFeedback('correct');
      const newScore = score + 1;
      const newStreak = streak + 1;
      setScore(newScore);
      setStreak(newStreak);
      spawnParticles();
      if (newScore >= POINTS_TO_WIN) { setWon(true); setGameOver(true); return; }
      setTimeout(() => nextQuestion(), 800);
    } else {
      setFeedback('wrong');
      setStreak(0);
      const newLives = lives - 1;
      setLives(newLives);
      if (newLives <= 0) { setTimeout(() => setGameOver(true), 600); return; }
      setTimeout(() => { setFeedback(null); setInput(''); inputRef.current?.focus(); }, 900);
    }
  };

  const restart = () => {
    setScore(0); setStreak(0); setLives(MAX_LIVES);
    setGameOver(false); setWon(false); setFeedback(null); setInput('');
    nextQuestion(difficulty);
  };

  // ── Difficulty selection ──────────────────────────────────────────────────
  if (!difficulty) {
    return (
      <div className="gradient-bg math-bg min-h-screen flex flex-col items-center justify-center p-6">
        <button onClick={() => navigate('/')} className="absolute top-6 left-6 btn-secondary text-sm py-2 px-4">
          ← Zurück
        </button>
        <h1 className="text-4xl font-black text-white mb-2">Lernmodus</h1>
        <p className="text-white/50 mb-10">Wähle dein Schwierigkeitslevel</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 w-full max-w-2xl">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.id}
              onClick={() => setDifficulty(d.id)}
              className="card hover:bg-white/10 hover:scale-105 transition-all duration-200 text-center cursor-pointer border-2 border-transparent hover:border-purple-500/50"
            >
              <div className="text-4xl mb-3">{d.emoji}</div>
              <div className="text-xl font-bold text-white mb-1">{d.label}</div>
              <div className="text-white/50 text-sm">{d.desc}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ── Game Over / Won screen ────────────────────────────────────────────────
  if (gameOver) {
    return (
      <div className="gradient-bg math-bg min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <div className="text-7xl mb-4">{won ? '🏆' : '💀'}</div>
        <h2 className="text-4xl font-black text-white mb-3">
          {won ? 'Geschafft!' : 'Game Over'}
        </h2>
        <p className="text-white/60 text-xl mb-2">Endstand: <span className="text-yellow-400 font-bold">{score} Punkte</span></p>
        <p className="text-white/40 mb-8">Bester Streak: {streak}</p>
        <div className="flex gap-4 flex-wrap justify-center">
          <button onClick={restart} className="btn-primary text-lg py-4 px-8">Nochmal spielen</button>
          <button onClick={() => setDifficulty(null)} className="btn-secondary text-lg py-4 px-8">Level wechseln</button>
          <button onClick={() => navigate('/')} className="btn-secondary text-lg py-4 px-8">Startseite</button>
        </div>
      </div>
    );
  }

  // ── Main game ─────────────────────────────────────────────────────────────
  const diffInfo = DIFFICULTIES.find((d) => d.id === difficulty);

  return (
    <div className="gradient-bg math-bg min-h-screen flex flex-col p-4">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-6 max-w-2xl mx-auto w-full">
        <button onClick={() => navigate('/')} className="btn-secondary text-sm py-2 px-4">← Zurück</button>
        <div className="flex items-center gap-2">
          <span className="text-sm text-white/40">{diffInfo?.emoji} {diffInfo?.label}</span>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-3 gap-3 max-w-2xl mx-auto w-full mb-8">
        <div className="card text-center py-3">
          <div className="text-2xl font-black text-yellow-400">{score}</div>
          <div className="text-xs text-white/40 mt-1">Punkte</div>
        </div>
        <div className="card text-center py-3">
          <div className="text-2xl font-black text-purple-400">{streak}</div>
          <div className="text-xs text-white/40 mt-1">Streak 🔥</div>
        </div>
        <div className="card text-center py-3">
          <div className="text-2xl">{Array.from({ length: MAX_LIVES }, (_, i) => i < lives ? '❤️' : '🖤').join('')}</div>
          <div className="text-xs text-white/40 mt-1">Leben</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="max-w-2xl mx-auto w-full mb-8">
        <div className="flex justify-between text-xs text-white/40 mb-1">
          <span>{score} / {POINTS_TO_WIN} Punkte</span>
          <span>{Math.round((score / POINTS_TO_WIN) * 100)}%</span>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-purple-500 to-yellow-400 rounded-full transition-all duration-500"
            style={{ width: `${Math.min((score / POINTS_TO_WIN) * 100, 100)}%` }}
          />
        </div>
      </div>

      {/* Question card */}
      <div className={`card max-w-2xl mx-auto w-full relative ${
        feedback === 'correct' ? 'border-green-400/60 bg-green-500/10' :
        feedback === 'wrong'   ? 'border-red-400/60 bg-red-500/10' : ''
      } transition-all duration-300`}>
        {/* Particles */}
        {particles.map((p) => (
          <div
            key={p.id}
            className="particle"
            style={{ '--tx': p.tx, '--ty': p.ty, background: p.color, left: '50%', top: '40%' }}
          />
        ))}

        {currentQ && <MathQuestion question={currentQ.question} isFraction={currentQ.isFraction} className="mb-8 mt-4" />}

        {/* Feedback overlay */}
        {feedback && (
          <div className={`text-center text-2xl font-bold mb-4 ${feedback === 'correct' ? 'text-green-400' : 'text-red-400'}`}>
            {feedback === 'correct'
              ? ['Richtig! 🎉', 'Super! ✨', 'Klasse! 🌟', 'Perfekt! 💯'][Math.floor(Math.random() * 4)]
              : `Falsch! Richtige Antwort: ${currentQ?.displayAnswer} ❌`}
          </div>
        )}

        {/* Input */}
        <div className="flex gap-3">
          <input
            ref={inputRef}
            type="text"
            inputMode="decimal"
            placeholder={currentQ?.isFraction ? 'z.B. 3/4 oder 0.75' : 'Deine Antwort...'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && submit()}
            disabled={!!feedback}
            className="input-field text-2xl font-bold text-center"
          />
          <button
            onClick={submit}
            disabled={!!feedback || !input.trim()}
            className="btn-primary text-lg py-3 px-6 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            ✓
          </button>
        </div>

        <p className="text-center text-white/30 text-xs mt-3">Enter drücken oder ✓ klicken</p>
      </div>
    </div>
  );
}
