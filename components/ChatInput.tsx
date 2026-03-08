'use client';

import { useState, useRef, useEffect } from 'react';

interface Props {
  onSend: (text: string) => void;
  disabled: boolean;
  placeholder?: string;
}

export default function ChatInput({ onSend, disabled, placeholder = '回答を入力...' }: Props) {
  const [text, setText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // 送信後にフォーカスを戻す
  useEffect(() => {
    if (!disabled) textareaRef.current?.focus();
  }, [disabled]);

  function handleSend() {
    const trimmed = text.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  return (
    <div className="flex gap-2 items-end">
      <textarea
        ref={textareaRef}
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        rows={1}
        className="flex-1 resize-none px-4 py-3 rounded-xl bg-gray-800 text-white
                   placeholder-gray-500 border border-gray-700 focus:outline-none
                   focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500
                   transition text-sm disabled:opacity-50 disabled:cursor-not-allowed
                   max-h-32 overflow-y-auto"
        style={{ minHeight: '48px' }}
      />
      <button
        onClick={handleSend}
        disabled={disabled || !text.trim()}
        className="px-4 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white
                   font-medium text-sm transition disabled:opacity-40
                   disabled:cursor-not-allowed flex-shrink-0"
      >
        送信
      </button>
    </div>
  );
}
