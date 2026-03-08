'use client';

import { useEffect, useRef } from 'react';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface Props {
  messages: ChatMessage[];
  streamingText: string;
  isStreaming: boolean;
}

function MessageBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs mr-2 mt-1 flex-shrink-0">
          🤖
        </div>
      )}
      <div
        className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap
          ${isUser
            ? 'bg-indigo-600 text-white rounded-tr-sm'
            : 'bg-gray-800 text-gray-100 rounded-tl-sm'
          }`}
      >
        {msg.content}
      </div>
    </div>
  );
}

export default function ChatWindow({ messages, streamingText, isStreaming }: Props) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingText]);

  return (
    <div className="flex-1 overflow-y-auto space-y-4 px-1 py-2">
      {messages.map((msg, i) => (
        <MessageBubble key={i} msg={msg} />
      ))}

      {/* ストリーミング中のAIメッセージ */}
      {isStreaming && (
        <div className="flex justify-start">
          <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center text-xs mr-2 mt-1 flex-shrink-0">
            🤖
          </div>
          <div className="max-w-[80%] px-4 py-3 rounded-2xl rounded-tl-sm bg-gray-800 text-gray-100 text-sm leading-relaxed whitespace-pre-wrap">
            {streamingText || (
              <span className="flex gap-1 items-center text-gray-400">
                <span className="animate-bounce delay-0">●</span>
                <span className="animate-bounce delay-150">●</span>
                <span className="animate-bounce delay-300">●</span>
              </span>
            )}
          </div>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
