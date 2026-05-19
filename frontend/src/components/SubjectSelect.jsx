import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SUBJECTS } from '../data/subjects.js';

export default function SubjectSelect() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-10"
         style={{ background: '#0a0a14' }}>
      {/* Glowing orbs */}
      <div className="fixed top-1/4 -left-20 w-72 h-72 rounded-full blur-3xl pointer-events-none"
           style={{ background: 'rgba(96,165,250,0.08)' }} />
      <div className="fixed bottom-1/4 -right-20 w-96 h-96 rounded-full blur-3xl pointer-events-none"
           style={{ background: 'rgba(16,185,129,0.07)' }} />

      <button onClick={() => navigate('/')}
              className="absolute top-6 left-6 btn-secondary text-sm py-2 px-4">
        ← Zurück
      </button>

      <div className="relative z-10 text-center mb-10 animate-fade-in">
        <div className="text-5xl mb-3">📚</div>
        <h1 className="text-4xl font-black text-white mb-2">Lernmodus</h1>
        <p style={{ color: 'rgba(255,255,255,0.45)' }}>Wähle ein Fach</p>
      </div>

      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full max-w-4xl animate-slide-up">
        {SUBJECTS.map((subject) => (
          <button
            key={subject.id}
            onClick={() => navigate(`/learn/${subject.id}`)}
            className="rounded-2xl p-6 text-left transition-all duration-200 hover:scale-105 active:scale-95 border-2 group"
            style={{
              background: 'rgba(255,255,255,0.04)',
              borderColor: 'rgba(255,255,255,0.08)',
            }}
            onMouseEnter={e => {
              e.currentTarget.style.borderColor = subject.color;
              e.currentTarget.style.boxShadow = `0 0 30px ${subject.color}33`;
              e.currentTarget.style.background = `${subject.color}11`;
            }}
            onMouseLeave={e => {
              e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
              e.currentTarget.style.boxShadow = 'none';
              e.currentTarget.style.background = 'rgba(255,255,255,0.04)';
            }}
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl"
                   style={{ background: subject.gradient }}>
                {subject.emoji}
              </div>
              <div>
                <div className="text-lg font-black text-white">{subject.name}</div>
                <div className="text-sm" style={{ color: 'rgba(255,255,255,0.4)' }}>
                  {subject.topics.length} {subject.topics.length === 1 ? 'Thema' : 'Themen'}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {subject.topics.map(topic => (
                <span key={topic.id}
                      className="text-xs px-2 py-1 rounded-full"
                      style={{ background: 'rgba(255,255,255,0.08)', color: 'rgba(255,255,255,0.5)' }}>
                  {topic.emoji} {topic.name}
                </span>
              ))}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
