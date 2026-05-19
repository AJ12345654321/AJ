import React from 'react';

/**
 * Reusable component that displays a math question with large, clear typography.
 *
 * Props:
 *   question  {string}  – The question text, e.g. "7 × 8"
 *   isFraction {boolean} – Whether the question involves fractions
 *   className  {string}  – Optional extra Tailwind classes for the wrapper
 */
export default function MathQuestion({ question, isFraction = false, className = '' }) {
  if (!question) return null;

  // Split on known operators to add spacing / colour
  const parts = question.split(/(\+|-|×|÷|\/)/g);

  return (
    <div className={`flex items-center justify-center gap-2 ${className}`}>
      <div className="flex items-center gap-2 flex-wrap justify-center">
        {parts.map((part, i) => {
          const isOp = ['+', '-', '×', '÷', '/'].includes(part.trim());
          return (
            <span
              key={i}
              className={
                isOp
                  ? 'text-yellow-400 font-black text-5xl sm:text-6xl leading-none select-none'
                  : 'text-white font-black text-5xl sm:text-6xl leading-none tabular-nums'
              }
            >
              {part}
            </span>
          );
        })}
        <span className="text-white/50 font-black text-5xl sm:text-6xl leading-none select-none">
          = ?
        </span>
      </div>

      {isFraction && (
        <span className="ml-2 inline-flex items-center bg-purple-500/20 border border-purple-400/40 rounded-full px-3 py-1 text-xs text-purple-300 font-medium">
          Bruch
        </span>
      )}
    </div>
  );
}
