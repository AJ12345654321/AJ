import React, { useState } from 'react';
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

export default function FlashcardMode() {
  const navigate = useNavigate();
  const { subjectId, topicId } = useParams();

  const subject = SUBJECTS.find(s => s.id === subjectId);
  const topic = subject?.topics.find(t => t.id === topicId);

  const [cards] = useState(() => shuffle(topic?.flashcards ?? []));
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState(new Set());
  const [unknown, setUnknown] = useState(new Set());
  const [done, setDone] = useState(false);

  if (!topic) return <div className="min-h-screen flex items-center justify-center text-white" style={{ background: '#0a0a14' }}>Thema nicht gefunden.</div>;

  const card = cards[index];
  const progress = ((index) / cards.length) * 100;

  const mark = (isKnown) => {
    const newSet = new Set(isKnown ? known : unknown);
    newSet.add(index);
    if (isKnown) setKnown(newSet); else setUnknown(newSet);

    if (index + 1 >= cards.length) {
      setDone(true);
    } else {
      setIndex(index + 1);
      setFlipped(false);
    }
  };

  if (done) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center"
           style={{ background: '#0a0a14' }}>
        <div className="text-6xl mb-4 animate-bounce-in">🎉</div>
        <h2 className="text-4xl font-black text-white mb-6">Alle Karten durch!</h2>

        <div className="flex gap-6 mb-10">
          <div className="rounded-2xl p-6 text-center min-w-[100px]"
               style={{ background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.3)' }}>
            <div className="text-3xl font-black" style={{ color: '#10b981' }}>{known.size}</div>
            <div className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.5)' }}>Gewusst ✓</div>
          </div>
          <div className="rounded-2xl p-6 text-center min-w-[100px]"
               style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)' }}>
            <div className="text-3xl font-black" style={{ color: '#ef4444' }}>{unknown.size}</div>
            <div className="text-sm mt-1" style={{ color: 'rgba(255,255,255,0.5)' }}>Nochmal üben</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => { setIndex(0); setFlipped(false); setKnown(new Set()); setUnknown(new Set()); setDone(false); }}
            className="btn-primary py-3 px-6">
            Nochmal
          </button>
          <button
            onClick={() => navigate(`/learn/${subjectId}/${topicId}/quiz`)}
            className="btn-secondary py-3 px-6">
            Zum Quiz →
          </button>
          <button
            onClick={() => navigate(`/learn/${subjectId}`)}
            className="btn-secondary py-3 px-6">
            Zurück zu Themen
          </button>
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
          {topic.emoji} {topic.name} – Karteikarten
        </span>
        <span className="text-sm" style={{ color: 'rgba(255,255,255,0.35)' }}>
          {index + 1} / {cards.length}
        </span>
      </div>

      {/* Progress */}
      <div className="px-4 pt-4 max-w-2xl mx-auto w-full">
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.08)' }}>
          <div className="h-full rounded-full transition-all duration-500"
               style={{ width: `${progress}%`, background: subject.gradient }} />
        </div>
        <div className="flex justify-between mt-1 text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
          <span>✓ {known.size} gewusst</span>
          <span>✗ {unknown.size} nochmal</span>
        </div>
      </div>

      {/* Card */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 py-6">
        <div className="w-full max-w-2xl" style={{ perspective: '1000px' }}>
          <div
            onClick={() => setFlipped(f => !f)}
            className="relative cursor-pointer"
            style={{
              transformStyle: 'preserve-3d',
              transition: 'transform 0.5s ease',
              transform: flipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
              minHeight: '280px',
            }}
          >
            {/* Front */}
            <div className="absolute inset-0 rounded-2xl p-8 flex flex-col items-center justify-center text-center"
                 style={{
                   backfaceVisibility: 'hidden',
                   background: 'rgba(255,255,255,0.04)',
                   border: '2px solid rgba(255,255,255,0.1)',
                 }}>
              <div className="text-xs uppercase tracking-widest mb-4" style={{ color: 'rgba(255,255,255,0.3)' }}>Frage</div>
              <p className="text-2xl font-bold text-white leading-snug">{card.front}</p>
              <p className="text-sm mt-6" style={{ color: 'rgba(255,255,255,0.25)' }}>Klicken zum Umdrehen</p>
            </div>

            {/* Back */}
            <div className="absolute inset-0 rounded-2xl p-8 flex flex-col items-center justify-center text-center"
                 style={{
                   backfaceVisibility: 'hidden',
                   transform: 'rotateY(180deg)',
                   background: `${subject.color}18`,
                   border: `2px solid ${subject.color}44`,
                 }}>
              <div className="text-xs uppercase tracking-widest mb-4" style={{ color: subject.color, opacity: 0.7 }}>Antwort</div>
              <p className="text-xl font-semibold text-white leading-relaxed whitespace-pre-line">{card.back}</p>
            </div>
          </div>
        </div>

        {/* Buttons – only show when flipped */}
        <div className={`flex gap-4 mt-6 transition-all duration-300 ${flipped ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
          <button
            onClick={() => mark(false)}
            className="py-3 px-8 rounded-xl font-bold transition-all duration-200 hover:scale-105 active:scale-95 border"
            style={{ background: 'rgba(239,68,68,0.15)', borderColor: 'rgba(239,68,68,0.4)', color: '#fca5a5' }}
          >
            ✗ Nochmal üben
          </button>
          <button
            onClick={() => mark(true)}
            className="py-3 px-8 rounded-xl font-bold transition-all duration-200 hover:scale-105 active:scale-95 border"
            style={{ background: 'rgba(16,185,129,0.15)', borderColor: 'rgba(16,185,129,0.4)', color: '#6ee7b7' }}
          >
            ✓ Gewusst!
          </button>
        </div>

        {!flipped && (
          <p className="mt-6 text-sm" style={{ color: 'rgba(255,255,255,0.2)' }}>
            Karte anklicken, um die Antwort zu sehen
          </p>
        )}
      </div>
    </div>
  );
}
