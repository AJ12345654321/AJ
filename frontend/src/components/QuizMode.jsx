import React, { useState, useCallback } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { SUBJECTS } from '../data/subjects.js';

function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const OPTION_LABELS = ['A', 'B', 'C', 'D'];
const MAX_LIVES = 3;

export default function QuizMode() {
  const navigate = useNavigate();
  const { subjectId, topicId } = useParams();

  const subject = SUBJECTS.find(s => s.id === subjectId);
  const topic = subject?.topics.find(t => t.id === topicId);

  const [questions] = useState(() => shuffle(topic?.quiz ?? []));
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [result, setResult] = useState(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [lives, setLives] = useState(MAX_LIVES);
  const [gameOver, setGameOver] = useState(false);
  const [particles, setParticles] = useState([]);

  if (!topic) return <div className="min-h-screen flex items-center justify-center text-white" style={{ background: '#0a0a14' }}>Thema nicht gefunden.</div>;

  const won = index >= questions.length;
  const q = questions[index];

  const spawnParticles = useCallback(() => {
    const colors = [subject?.color ?? '#fbbf24', '#10b981', '#a78bfa', '#f472b6'];
    setParticles(Array.from({ length: 8 }, (_, i) => ({
      id: Date.now() + i,
      color: colors[i % colors.length],
      tx: `${Math.floor(Math.random() * 200) - 100}px`,
      ty: `${Math.floor(Math.random() * 100) - 130}px`,
    })));
    setTimeout(() => setParticles([]), 900);
  }, [subject]);

  const handleAnswer = (idx) => {
    if (result !== null) return;
    setSelected(idx);
    const correct = idx === q.correctIndex;
    setResult(correct ? 'correct' : 'wrong');

    if (correct) {
      spawnParticles();
      const newStreak = streak + 1;
      setStreak(newStreak);
      setBestStreak(s => Math.max(s, newStreak));
      setScore(s => s + 1);
      setTimeout(() => {
        setIndex(i => i + 1);
        setSelected(null);
        setResult(null);
      }, 900);
    } else {
      setStreak(0);
      const newLives = lives - 1;
      setLives(newLives);
      if (newLives <= 0) {
        setTimeout(() => setGameOver(true), 800);
      } else {
        setTimeout(() => {
          setIndex(i => i + 1);
          setSelected(null);
          setResult(null);
        }, 1400);
      }
    }
  };

  const restart = () => {
    setIndex(0);
    setSelected(null);
    setResult(null);
    setScore(0);
    setStreak(0);
    setBestStreak(0);
    setLives(MAX_LIVES);
    setGameOver(false);
  };

  // Finished or game over
  if (won || gameOver) {
    const pct = Math.round((score / questions.length) * 100);
    const grade = pct >= 90 ? '🏆 Ausgezeichnet!' : pct >= 70 ? '✨ Gut gemacht!' : pct >= 50 ? '📚 Weiter üben' : '💪 Nicht aufgeben!';
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center"
           style={{ background: '#0a0a14' }}>
        <div className="text-6xl mb-4 animate-bounce-in">{won ? '🏆' : '💀'}</div>
        <h2 className="text-4xl font-black text-white mb-2">{won ? 'Quiz abgeschlossen!' : 'Game Over'}</h2>
        <p className="text-lg mb-8" style={{ color: 'rgba(255,255,255,0.5)' }}>{grade}</p>

        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { label: 'Punkte', value: `${score} / ${questions.length}`, color: subject?.color },
            { label: 'Ergebnis', value: `${pct}%`, color: pct >= 70 ? '#10b981' : '#ef4444' },
            { label: 'Bester Streak', value: `🔥 ${bestStreak}`, color: '#a78bfa' },
          ].map(({ label, value, color }) => (
            <div key={label} className="rounded-2xl p-5 text-center"
                 style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="text-2xl font-black" style={{ color }}>{value}</div>
              <div className="text-xs mt-1" style={{ color: 'rgba(255,255,255,0.4)' }}>{label}</div>
            </div>
          ))}
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button onClick={restart} className="btn-primary py-3 px-6">Nochmal</button>
          <button onClick={() => navigate(`/learn/${subjectId}/${topicId}/cards`)}
                  className="btn-secondary py-3 px-6">Zu Karteikarten</button>
          <button onClick={() => navigate(`/learn/${subjectId}`)}
                  className="btn-secondary py-3 px-6">Zurück</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#0a0a14' }}>
      {/* Top bar */}
      <div className="flex items-center justify-between px-4 py-3 shrink-0"
           style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
        <button onClick={() => navigate(`/learn/${subjectId}`)}
                className="btn-secondary text-sm py-2 px-3">← Zurück</button>
        <span className="text-sm font-medium" style={{ color: 'rgba(255,255,255,0.5)' }}>
          {topic.emoji} {topic.name}
        </span>
        <span className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>
          {index + 1} / {questions.length}
        </span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 px-4 py-4 max-w-2xl mx-auto w-full">
        {[
          { value: score, label: 'Punkte', color: subject?.color ?? '#fbbf24' },
          { value: streak > 0 ? `🔥 ${streak}` : '–', label: 'Streak', color: '#a78bfa' },
          { value: Array.from({ length: MAX_LIVES }, (_, i) => i < lives ? '❤️' : '🖤').join(''), label: 'Leben', color: '#ef4444' },
        ].map(({ value, label, color }) => (
          <div key={label} className="rounded-xl py-3 text-center"
               style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)' }}>
            <div className="text-2xl font-black" style={{ color }}>{value}</div>
            <div className="text-xs mt-0.5" style={{ color: 'rgba(255,255,255,0.4)' }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Progress bar */}
      <div className="px-4 max-w-2xl mx-auto w-full mb-4">
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <div className="h-full rounded-full transition-all duration-500"
               style={{ width: `${(index / questions.length) * 100}%`, background: subject?.gradient }} />
        </div>
      </div>

      {/* Question card */}
      <div className="flex-1 px-4 max-w-2xl mx-auto w-full">
        <div className="relative rounded-2xl p-6"
             style={{
               background: result === 'correct' ? 'rgba(16,185,129,0.08)' : result === 'wrong' ? 'rgba(239,68,68,0.08)' : 'rgba(255,255,255,0.03)',
               border: result === 'correct' ? '1px solid rgba(16,185,129,0.3)' : result === 'wrong' ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(255,255,255,0.07)',
               transition: 'all 0.2s ease',
             }}>
          {/* Particles */}
          {particles.map(p => (
            <div key={p.id} className="particle"
                 style={{ '--tx': p.tx, '--ty': p.ty, background: p.color, left: '50%', top: '40%' }} />
          ))}

          <p className="text-2xl sm:text-3xl font-black text-white text-center mb-6 leading-snug">
            {q.question}
          </p>

          {result && (
            <div className="text-center text-xl font-black mb-4 animate-bounce-in"
                 style={{ color: result === 'correct' ? '#10b981' : '#ef4444' }}>
              {result === 'correct' ? '✓ Richtig! 🎉' : `✗ Falsch! Richtig: ${q.options[q.correctIndex]}`}
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            {q.options.map((opt, idx) => {
              let borderColor = 'rgba(255,255,255,0.1)';
              let bg = 'rgba(255,255,255,0.04)';
              let textColor = 'rgba(255,255,255,0.85)';

              if (result !== null) {
                if (idx === q.correctIndex) {
                  bg = 'rgba(16,185,129,0.2)';
                  borderColor = 'rgba(16,185,129,0.6)';
                  textColor = '#6ee7b7';
                } else if (idx === selected && result === 'wrong') {
                  bg = 'rgba(239,68,68,0.2)';
                  borderColor = 'rgba(239,68,68,0.6)';
                  textColor = '#fca5a5';
                } else {
                  bg = 'rgba(255,255,255,0.02)';
                  textColor = 'rgba(255,255,255,0.3)';
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleAnswer(idx)}
                  disabled={result !== null}
                  className="text-left py-4 px-4 rounded-xl font-semibold transition-all duration-200 border"
                  style={{ background: bg, borderColor, color: textColor, cursor: result !== null ? 'default' : 'pointer' }}
                  onMouseEnter={e => { if (result === null) { e.currentTarget.style.borderColor = subject?.color ?? '#fbbf24'; e.currentTarget.style.background = `${subject?.color ?? '#fbbf24'}22`; }}}
                  onMouseLeave={e => { if (result === null) { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; }}}
                >
                  <span className="inline-block w-7 h-7 rounded-lg text-center text-xs font-black mr-2 align-middle"
                        style={{ background: 'rgba(255,255,255,0.12)', lineHeight: '1.75rem' }}>
                    {OPTION_LABELS[idx]}
                  </span>
                  {opt}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
