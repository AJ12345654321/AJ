import React from 'react';

/**
 * Displays the live score for both players in a duel.
 *
 * Props:
 *   players       {Array}  – [{ id, name }, ...]
 *   scores        {Object} – { [playerId]: number }
 *   myId          {string} – socket id of the local player
 *   lastCorrect   {string|null} – id of the player who last answered correctly
 *   maxScore      {number} – score needed to win (default 10)
 */
export default function ScoreBoard({ players = [], scores = {}, myId, lastCorrect, maxScore = 10 }) {
  return (
    <div className="flex items-stretch gap-3 w-full max-w-xl mx-auto">
      {players.map((player, idx) => {
        const score = scores[player.id] ?? 0;
        const isMe = player.id === myId;
        const justScored = lastCorrect === player.id;
        const pct = Math.min((score / maxScore) * 100, 100);

        return (
          <div
            key={player.id}
            className={`flex-1 rounded-2xl p-4 border transition-all duration-300 ${
              isMe
                ? 'bg-purple-600/20 border-purple-500/40'
                : 'bg-indigo-600/20 border-indigo-500/40'
            } ${justScored ? 'ring-2 ring-yellow-400 scale-105' : ''}`}
          >
            {/* Player label */}
            <div className="flex items-center gap-2 mb-2">
              <span className="text-lg">{isMe ? '🧑‍💻' : '🤖'}</span>
              <div className="min-w-0">
                <p className="font-bold text-sm truncate">{player.name}</p>
                <p className="text-xs text-white/40">{isMe ? '(Du)' : 'Gegner'}</p>
              </div>
              {justScored && (
                <span className="ml-auto text-yellow-400 text-xl animate-bounce-in">+1</span>
              )}
            </div>

            {/* Score number */}
            <p
              className={`text-4xl font-black tabular-nums text-center my-2 transition-transform ${
                justScored ? 'animate-pulse-scale' : ''
              } ${isMe ? 'text-purple-300' : 'text-indigo-300'}`}
            >
              {score}
            </p>

            {/* Progress bar */}
            <div className="h-2 bg-white/10 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isMe ? 'bg-purple-400' : 'bg-indigo-400'
                }`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-xs text-white/30 text-center mt-1">{score}/{maxScore}</p>
          </div>
        );
      })}
    </div>
  );
}
