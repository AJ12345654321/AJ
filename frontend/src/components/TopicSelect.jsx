import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { SUBJECTS } from '../data/subjects.js';

export default function TopicSelect() {
  const navigate = useNavigate();
  const { subjectId } = useParams();

  const subject = SUBJECTS.find(s => s.id === subjectId);
  if (!subject) return <div className="min-h-screen flex items-center justify-center text-white" style={{ background: '#0a0a14' }}>Fach nicht gefunden.</div>;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10"
         style={{ background: '#0a0a14' }}>
      <div className="fixed top-1/4 -left-20 w-72 h-72 rounded-full blur-3xl pointer-events-none"
           style={{ background: `${subject.color}11` }} />

      <button onClick={() => navigate('/learn')}
              className="absolute top-6 left-6 btn-secondary text-sm py-2 px-4">
        ← Zurück
      </button>

      <div className="relative z-10 text-center mb-10 animate-fade-in">
        <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4"
             style={{ background: subject.gradient, boxShadow: `0 0 40px ${subject.color}44` }}>
          {subject.emoji}
        </div>
        <h1 className="text-4xl font-black text-white mb-2">{subject.name}</h1>
        <p style={{ color: 'rgba(255,255,255,0.45)' }}>Wähle ein Thema und einen Modus</p>
      </div>

      <div className="relative z-10 flex flex-col gap-6 w-full max-w-2xl animate-slide-up">
        {subject.topics.map((topic) => (
          <div key={topic.id}
               className="rounded-2xl p-5 border"
               style={{ background: 'rgba(255,255,255,0.03)', borderColor: 'rgba(255,255,255,0.08)' }}>
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">{topic.emoji}</span>
              <div>
                <div className="text-lg font-bold text-white">{topic.name}</div>
                <div className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>{topic.description}</div>
              </div>
              <div className="ml-auto flex gap-2 text-xs" style={{ color: 'rgba(255,255,255,0.3)' }}>
                <span>🃏 {topic.flashcards.length}</span>
                <span>❓ {topic.quiz.length}</span>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => navigate(`/learn/${subject.id}/${topic.id}/cards`)}
                className="flex-1 py-3 rounded-xl font-bold text-sm transition-all duration-200 hover:scale-105 active:scale-95 border"
                style={{
                  background: 'rgba(251,191,36,0.1)',
                  borderColor: 'rgba(251,191,36,0.3)',
                  color: '#fbbf24',
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = 'rgba(251,191,36,0.2)';
                  e.currentTarget.style.boxShadow = '0 0 20px rgba(251,191,36,0.25)';
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = 'rgba(251,191,36,0.1)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                🃏 Karteikarten
              </button>

              <button
                onClick={() => navigate(`/learn/${subject.id}/${topic.id}/quiz`)}
                className="flex-1 py-3 rounded-xl font-bold text-sm transition-all duration-200 hover:scale-105 active:scale-95 border"
                style={{
                  background: `${subject.color}1a`,
                  borderColor: `${subject.color}44`,
                  color: subject.color,
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = `${subject.color}30`;
                  e.currentTarget.style.boxShadow = `0 0 20px ${subject.color}33`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = `${subject.color}1a`;
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                ❓ Quiz starten
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
