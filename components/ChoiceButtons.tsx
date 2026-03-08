'use client';

import { useState } from 'react';

interface Props {
  choices: string[];
  onSelect: (choice: string) => void;
  disabled: boolean;
}

const LABELS = ['A', 'B', 'C', 'D'];
const COLORS = [
  'hover:bg-blue-700 border-blue-600',
  'hover:bg-emerald-700 border-emerald-600',
  'hover:bg-amber-700 border-amber-600',
  'hover:bg-rose-700 border-rose-600',
];
const SELECTED_COLORS = [
  'bg-blue-600 border-blue-500',
  'bg-emerald-600 border-emerald-500',
  'bg-amber-600 border-amber-500',
  'bg-rose-600 border-rose-500',
];

export default function ChoiceButtons({ choices, onSelect, disabled }: Props) {
  const [selected, setSelected] = useState<number | null>(null);

  function handleSelect(index: number, choice: string) {
    if (disabled || selected !== null) return;
    setSelected(index);
    onSelect(choice);
  }

  return (
    <div className="grid grid-cols-2 gap-2">
      {choices.map((choice, i) => (
        <button
          key={i}
          onClick={() => handleSelect(i, choice)}
          disabled={disabled || selected !== null}
          className={`flex items-start gap-3 px-4 py-3 rounded-xl border text-sm
                      text-left transition font-medium
                      ${selected === i
                        ? SELECTED_COLORS[i] + ' text-white'
                        : 'bg-gray-800 border-gray-600 text-gray-200 ' + COLORS[i]
                      }
                      disabled:cursor-not-allowed`}
        >
          <span className={`flex-shrink-0 w-6 h-6 rounded-full border flex items-center
                            justify-center text-xs font-bold
                            ${selected === i ? 'border-white text-white' : 'border-gray-400 text-gray-400'}`}>
            {LABELS[i]}
          </span>
          <span className="leading-snug">{choice.replace(/^[A-D][.．）)]\s*/, '')}</span>
        </button>
      ))}
    </div>
  );
}
