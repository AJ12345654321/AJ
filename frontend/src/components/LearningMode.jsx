import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

const DIFFICULTIES = [
  { id: 'easy',   label: 'Leicht',  desc: '+/−  bis 10',          emoji: '🟢', color: '#10b981' },
  { id: 'medium', label: 'Mittel',  desc: '+/−/×  bis 50',        emoji: '🟡', color: '#fbbf24' },
  { id: 'hard',   label: 'Schwer',  desc: 'Alle Ops + Brüche',    emoji: '🔴', color: '#ef4444' },
];

function randomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
function gcd(a, b) { return b === 0 ? a : gcd(b, a % b); }
function lcm(a, b)  { return (a * b) / gcd(a, b); }

function generateWrongOptions(correct, count = 3) {
  const wrong = new Set();
  let i = 0;
  while (wrong.size < count && i < 100) {
    i++;
    let delta;
    const r = Math.random();
    if (r < 0.4)       delta = randomInt(1, 5) * (Math.random() < 0.5 ? 1 : -1);
    else if (r < 0.7)  delta = randomInt(6, 15) * (Math.random() < 0.5 ? 1 : -1);
    else               delta = Math.round(correct * [0.9, 1.1, 0.8, 1.2][randomInt(0, 3)]) - correct;

    const candidate = correct + delta;
    if (candidate !== correct && candidate >= 0 && !wrong.has(candidate)) wrong.add(candidate);
  }
  let fill = 1;
  while (wrong.size < count) { if (!wrong.has(correct + fill)) wrong.add(correct + fill); fill++; }
  return Array.from(wrong).slice(0, count);
}

function generateFractionWrongOptions(correctDisplay, correctVal) {
  const opts = [];
  const dens = [2, 3, 4, 5, 6, 8, 10];
  let i = 0;
  while (opts.length < 3 && i < 60) {
    i++;
    const num = randomInt(1, 10);
    const den = dens[randomInt(0, dens.length - 1)];
    if (Math.abs(num / den - correctVal) > 0.001) {
      const g = gcd(num, den);
      const sn = num / g; const sd = den / g;
      const d = sd === 1 ? `${sn}` : `${sn}/${sd}`;
      if (d !== correctDisplay && !opts.includes(d)) opts.push(d);
    }
  }
  while (opts.length < 3) opts.push(`${opts.length + 2}/${opts.length + 3}`);
  return opts;
}

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(0, i);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateQuestion(difficulty) {
  let allowedOps, range;
  if (difficulty === 'easy')        { allowedOps = ['+', '-'];           range = { min: 1, max: 10 }; }
  else if (difficulty === 'medium') { allowedOps = ['+', '-', '*'];      range = { min: 1, max: 50 }; }
  else                              { allowedOps = ['+', '-', '*', '/']; range = { min: 1, max: 100 }; }

  const op = allowedOps[randomInt(0, allowedOps.length - 1)];
  let a, b, answer, questionText;

  switch (op) {
    case '+':
      a = randomInt(range.min, range.max); b = randomInt(range.min, range.max);
      answer = a + b; questionText = `${a} + ${b}`; break;
    case '-':
      a = randomInt(range.min, range.max); b = randomInt(range.min, a);
      answer = a - b; questionText = `${a} − ${b}`; break;
    case '*':
      a = randomInt(1, difficulty === 'hard' ? 20 : 12);
      b = randomInt(1, difficulty === 'hard' ? 20 : 12);
      answer = a * b; questionText = `${a} × ${b}`; break;
    case '/': {
      const useFraction = difficulty === 'hard' && Math.random() < 0.3;
      if (useFraction) {
        const dens = [2, 3, 4, 5, 6, 8, 10];
        const d1 = dens[randomInt(0, dens.length - 1)];
        const d2 = dens[randomInt(0, dens.length - 1)];
        const n1 = randomInt(1, d1 - 1); const n2 = randomInt(1, d2 - 1);
        const l = lcm(d1, d2);
        const num = n1 * (l / d1) + n2 * (l / d2);
        const g = gcd(num, l);
        const sn = num / g; const sd = l / g;
        const correctDisplay = sd === 1 ? `${sn}` : `${sn}/${sd}`;
        const correctVal = sd === 1 ? sn : sn / sd;
        const wrongDisplays = generateFractionWrongOptions(correctDisplay, correctVal);
        const allOpts = shuffle([correctDisplay, ...wrongDisplays]);
        return { question: `${n1}/${d1} + ${n2}/${d2} = ?`, options: allOpts, correctIndex: allOpts.indexOf(correctDisplay), isFraction: true };
      }
      b = randomInt(1, difficulty === 'hard' ? 20 : 12);
      a = b * randomInt(1, 10);
      answer = a / b; questionText = `${a} ÷ ${b}`; break;
    }
    default:
      a = randomInt(1, 10); b = randomInt(1, 10); answer = a + b; questionText = `${a} + ${b}`;
  }

  const correctDisplay = String(answer);
  const allOpts = shuffle([correctDisplay, ...generateWrongOptions(answer).map(String)]);
  return { question: `${questionText} = ?`, options: allOpts, correctIndex: allOpts.indexOf(correctDisplay), isFraction: false };
}

const MAX_LIVES = 3;
const POINTS_TO_WIN = 20;
const OPTION_LABELS = ['A', 'B', 'C', 'D'];

export default function LearningMode() {
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState(null);
  const [currentQ, setCurrentQ] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [gameOver, setGameOver] = useState(false);
  const [won, setWon] = useState(false);
  const [selected, setSelected] = useState(null); // index selected
  const [result, setResult] = useState(null); // 'correct' | 'wrong'
  const [particles, setParticles] = useState([]);
  const [hint, setHint] = useState(null);
  const [hintLoading, setHintLoading] = useState(false);

  const nextQuestion = useCallback((diff) => {
    setCurrentQ(generateQuestion(diff || difficulty));
    setSelected(null);
    setResult(null);
    setHint(null);
    setHintLoading(false);
  }, [difficulty]);

  const fetchHint = async () => {
    if (!currentQ || hintLoading) return;
    setHintLoading(true);
    setHint(null);
    try {
      const res = await fetch('http://localhost:3001/api/hint', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: currentQ.question,
          wrongAnswer: selected !== null ? currentQ.options[selected] : '?',
          correctAnswer: currentQ.options[currentQ.correctIndex],
          difficulty,
        }),
      });
      const data = await res.json();
      setHint(data.hint || data.error || 'Kein Hinweis verfügbar.');
    } catch {
      setHint('Hinweis konnte nicht geladen werden.');
    } finally {
      setHintLoading(false);
    }
  };

  useEffect(() => {
    if (difficulty) nextQuestion(difficulty);
  }, [difficulty]); // eslint-disable-line

  const spawnParticles = () => {
    const colors = ['#fbbf24', '#10b981', '#a78bfa', '#f472b6', '#60a5fa'];
    setParticles(Array.from({ length: 10 }, (_, i) => ({
      id: Date.now() + i,
      color: colors[i % colors.length],
      tx: `${randomInt(-100, 100)}px`,
      ty: `${randomInt(-130, -30)}px`,
    })));
    setTimeout(() => setParticles([]), 900);
  };

  const handleAnswer = (idx) => {
    if (result !== null || !currentQ) return;
    setSelected(idx);
    const correct = idx === currentQ.correctIndex;
    if (correct) {
      setResult('correct');
      const newScore = score + 1;
      const newStreak = streak + 1;
      setScore(newScore);
      setStreak(newStreak);
      spawnParticles();
      if (newScore >= POINTS_TO_WIN) { setTimeout(() => { setWon(true); setGameOver(true); }, 700); return; }
      setTimeout(() => nextQuestion(), 900);
    } else {
      setResult('wrong');
      setStreak(0);
      const newLives = lives - 1;
      setLives(newLives);
      if (newLives <= 0) { setTimeout(() => setGameOver(true), 800); return; }
      setTimeout(() => nextQuestion(), 1200);
    }
  };

  const restart = () => {
    setScore(0); setStreak(0); setLives(MAX_LIVES);
    setGameOver(false); setWon(false); setSelected(null); setResult(null);
    nextQuestion(difficulty);
  };

  // Difficulty selection
  if (!difficulty) {
    return (
      <div className="min-h-screen math-bg flex flex-col items-center justify-center p-6" style={{ background: '#0a0a14' }}>
        <button onClick={() => navigate('/')} className="absolute top-6 left-6 btn-secondary text-sm py-2 px-4">
          ← Zurück
        </button>
        <div className="text-center mb-10 animate-fade-in">
          <div className="text-5xl mb-3">📚</div>
          <h1 className="text-4xl font-black text-white mb-2">Lernmodus</h1>
          <p style={{ color: 'rgba(255,255,255,0.45)' }}>Wähle dein Schwierigkeitslevel</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 w-full max-w-2xl animate-slide-up">
          {DIFFICULTIES.map((d) => (
            <button
              key={d.id}
              onClick={() => setDifficulty(d.id)}
              className="rounded-2xl p-6 text-center cursor-pointer transition-all duration-200 hover:scale-105 active:scale-95 border-2"
              style={{
                background: 'rgba(255,255,255,0.04)',
                borderColor: 'rgba(255,255,255,0.08)',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.borderColor = d.color;
                e.currentTarget.style.boxShadow = `0 0 25px ${d.color}33`;
              }}
              onMouseLeave={e => {
                e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                e.currentTarget.style.boxShadow = 'none';
              }}
            >
              <div className="text-4xl mb-3">{d.emoji}</div>
              <div className="text-xl font-bold text-white mb-1">{d.label}</div>
              <div className="text-sm" style={{ color: 'rgba(255,255,255,0.45)' }}>{d.desc}</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Game Over screen
  if (gameOver) {
    return (
      <div className="min-h-screen math-bg flex flex-col items-center justify-center p-6 text-center" style={{ background: '#0a0a14' }}>
        <div className="text-7xl mb-4 animate-bounce-in">{won ? '🏆' : '💀'}</div>
        <h2 className="text-4xl font-black text-white mb-3">{won ? 'Geschafft!' : 'Game Over'}</h2>
        <p className="text-xl mb-2" style={{ color: 'rgba(255,255,255,0.6)' }}>
          Endstand: <span className="font-black" style={{ color: '#fbbf24' }}>{score} Punkte</span>
        </p>
        <p className="mb-10" style={{ color: 'rgba(255,255,255,0.4)' }}>
          Bester Streak: {streak > 0 ? `🔥 ${streak}` : '–'}
        </p>
        <div className="flex gap-4 flex-wrap justify-center">
          <button onClick={restart} className="btn-primary text-lg py-4 px-8">Nochmal spielen</button>
          <button onClick={() => setDifficulty(null)} className="btn-secondary text-lg py-4 px-8">Level wechseln</button>
          <button onClick={() => navigate('/')} className="btn-secondary text-lg py-4 px-8">Startseite</button>
        </div>
      </div>
    );
  }

  const diffInfo = DIFFICULTIES.find(d => d.id === difficulty);

  return (
    <div className="min-h-screen math-bg flex flex-col" style={{ background: '#0a0a14' }}>
      {/* Top bar */}
      <div
        className="flex items-center justify-between px-4 py-3 shrink-0"
        style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}
      >
        <button onClick={() => navigate('/')} className="btn-secondary text-sm py-2 px-3">← Zurück</button>
        <div className="flex items-center gap-4">
          <span className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>{diffInfo?.emoji} {diffInfo?.label}</span>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 px-4 py-4 max-w-2xl mx-auto w-full">
        <div className="rounded-xl py-3 text-center" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="text-2xl font-black" style={{ color: '#fbbf24' }}>{score}</div>
          <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>Punkte</div>
        </div>
        <div className="rounded-xl py-3 text-center" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="text-2xl font-black" style={{ color: streak >= 3 ? '#ef4444' : '#a78bfa' }}>{streak > 0 ? `🔥 ${streak}` : '–'}</div>
          <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>Streak</div>
        </div>
        <div className="rounded-xl py-3 text-center" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
          <div className="text-2xl">{Array.from({ length: MAX_LIVES }, (_, i) => i < lives ? '❤️' : '🖤').join('')}</div>
          <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>Leben</div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="px-4 max-w-2xl mx-auto w-full mb-4">
        <div className="flex justify-between text-xs mb-1" style={{ color: 'rgba(255,255,255,0.35)' }}>
          <span>{score} / {POINTS_TO_WIN}</span>
          <span>{Math.round((score / POINTS_TO_WIN) * 100)}%</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.min((score / POINTS_TO_WIN) * 100, 100)}%`,
              background: 'linear-gradient(90deg, #7c3aed, #fbbf24)',
            }}
          />
        </div>
      </div>

      {/* Question card */}
      <div className="flex-1 px-4 max-w-2xl mx-auto w-full">
        <div
          className="rounded-2xl p-6 relative"
          style={{
            background: result === 'correct' ? 'rgba(16,185,129,0.08)' : result === 'wrong' ? 'rgba(239,68,68,0.08)' : 'rgba(255,255,255,0.03)',
            border: result === 'correct' ? '1px solid rgba(16,185,129,0.3)' : result === 'wrong' ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(255,255,255,0.07)',
            transition: 'all 0.2s ease',
          }}
        >
          {/* Particles */}
          {particles.map((p) => (
            <div
              key={p.id}
              className="particle"
              style={{ '--tx': p.tx, '--ty': p.ty, background: p.color, left: '50%', top: '40%' }}
            />
          ))}

          {/* Question */}
          <div className="text-center mb-6">
            <p className="text-5xl sm:text-6xl font-black text-white leading-tight">
              {currentQ?.question || ''}
            </p>
          </div>

          {/* Answer result */}
          {result && (
            <div className="mb-4 animate-bounce-in">
              <div
                className="text-center text-xl font-black mb-3"
                style={{ color: result === 'correct' ? '#10b981' : '#ef4444' }}
              >
                {result === 'correct' ? '✓ Richtig! 🎉' : `✗ Falsch! Richtig: ${currentQ?.options[currentQ?.correctIndex]}`}
              </div>
              {result === 'wrong' && !hint && (
                <div className="text-center">
                  <button
                    onClick={fetchHint}
                    disabled={hintLoading}
                    className="text-sm py-2 px-4 rounded-xl font-semibold transition-all duration-200"
                    style={{
                      background: hintLoading ? 'rgba(167,139,250,0.2)' : 'rgba(167,139,250,0.15)',
                      border: '1px solid rgba(167,139,250,0.4)',
                      color: '#a78bfa',
                      cursor: hintLoading ? 'wait' : 'pointer',
                    }}
                  >
                    {hintLoading ? '⏳ Lade Hinweis…' : '💡 KI-Hinweis anzeigen'}
                  </button>
                </div>
              )}
              {hint && (
                <div
                  className="rounded-xl p-4 mt-2 text-sm leading-relaxed"
                  style={{
                    background: 'rgba(167,139,250,0.08)',
                    border: '1px solid rgba(167,139,250,0.25)',
                    color: 'rgba(255,255,255,0.8)',
                  }}
                >
                  <span style={{ color: '#a78bfa', fontWeight: 700 }}>💡 Hinweis: </span>
                  {hint}
                </div>
              )}
            </div>
          )}

          {/* Options */}
          {currentQ && (
            <div className="grid grid-cols-2 gap-3">
              {currentQ.options.map((opt, idx) => {
                let cls = 'answer-btn';
                if (result !== null) {
                  if (idx === currentQ.correctIndex) cls = 'answer-btn correct';
                  else if (idx === selected && result === 'wrong') cls = 'answer-btn wrong';
                  else cls = 'answer-btn disabled-btn';
                }
                return (
                  <button
                    key={idx}
                    className={cls}
                    onClick={() => handleAnswer(idx)}
                    disabled={result !== null}
                  >
                    <span
                      className="inline-block w-7 h-7 rounded-lg text-center text-sm font-black mr-2 align-middle"
                      style={{ background: 'rgba(255,255,255,0.12)', lineHeight: '1.75rem' }}
                    >
                      {OPTION_LABELS[idx]}
                    </span>
                    {opt}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
