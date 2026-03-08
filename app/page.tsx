'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

const DIFFICULTIES = [
  { value: 'easy',   label: '初級' },
  { value: 'medium', label: '中級' },
  { value: 'hard',   label: '上級' },
] as const;

const MODES = [
  { value: 'free',             label: '自由記述式', desc: 'テキストで自由に回答' },
  { value: 'multiple-choice',  label: '四択式',     desc: 'A〜Dのボタンから選択' },
] as const;

const QUESTION_COUNTS = [5, 10, 15, 20];

export default function HomePage() {
  const router = useRouter();
  const [keyword,        setKeyword]        = useState('');
  const [difficulty,     setDifficulty]     = useState<'easy' | 'medium' | 'hard'>('medium');
  const [mode,           setMode]           = useState<'free' | 'multiple-choice'>('free');
  const [totalQuestions, setTotalQuestions] = useState(10);
  const [loading,        setLoading]        = useState(false);
  const [error,          setError]          = useState('');

  async function handleStart(e: React.FormEvent) {
    e.preventDefault();
    if (!keyword.trim()) {
      setError('キーワードを入力してください');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          keyword: keyword.trim(),
          difficulty,
          mode,
          totalQuestions,
        }),
      });

      if (!res.ok) throw new Error('セッションの作成に失敗しました');

      const { sessionId } = await res.json();
      router.push(`/quiz/${sessionId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : '予期しないエラーが発生しました');
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">

        {/* ヘッダー */}
        <div className="text-center mb-10">
          <div className="text-5xl mb-3">🎮</div>
          <h1 className="text-3xl font-bold text-white tracking-tight">AI Quiz Bot</h1>
          <p className="text-gray-400 mt-2 text-sm">
            キーワードを入力してAIとクイズで遊ぼう
          </p>
        </div>

        <form onSubmit={handleStart} className="space-y-6">

          {/* キーワード入力 */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              テーマキーワード
            </label>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="例: 宇宙、日本史、料理、プログラミング..."
              className="w-full px-4 py-3 rounded-xl bg-gray-800 text-white placeholder-gray-500
                         border border-gray-700 focus:outline-none focus:border-indigo-500
                         focus:ring-1 focus:ring-indigo-500 transition"
              disabled={loading}
            />
          </div>

          {/* 難易度 */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">難易度</label>
            <div className="grid grid-cols-3 gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  onClick={() => setDifficulty(d.value)}
                  disabled={loading}
                  className={`py-2 rounded-xl text-sm font-medium transition
                    ${difficulty === d.value
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          {/* 形式 */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">出題形式</label>
            <div className="grid grid-cols-2 gap-2">
              {MODES.map((m) => (
                <button
                  key={m.value}
                  type="button"
                  onClick={() => setMode(m.value)}
                  disabled={loading}
                  className={`py-3 px-3 rounded-xl text-sm font-medium transition text-left
                    ${mode === m.value
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                >
                  <div className="font-semibold">{m.label}</div>
                  <div className="text-xs mt-0.5 opacity-75">{m.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* 問題数 */}
          <div>
            <label className="block text-sm font-medium text-gray-300 mb-2">
              問題数：<span className="text-indigo-400 font-bold">{totalQuestions}問</span>
            </label>
            <div className="grid grid-cols-4 gap-2">
              {QUESTION_COUNTS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setTotalQuestions(n)}
                  disabled={loading}
                  className={`py-2 rounded-xl text-sm font-medium transition
                    ${totalQuestions === n
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}
                >
                  {n}問
                </button>
              ))}
            </div>
          </div>

          {/* エラー */}
          {error && (
            <p className="text-red-400 text-sm text-center">{error}</p>
          )}

          {/* スタートボタン */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500
                       text-white font-bold text-lg transition disabled:opacity-50
                       disabled:cursor-not-allowed"
          >
            {loading ? '準備中...' : 'クイズをはじめる 🚀'}
          </button>
        </form>
      </div>
    </div>
  );
}
