'use client';

import { useEffect, useState, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import ScoreBoard from '@/components/ScoreBoard';
import ChatWindow, { type ChatMessage } from '@/components/ChatWindow';
import ChatInput from '@/components/ChatInput';
import ChoiceButtons from '@/components/ChoiceButtons';
import QuizReview from '@/components/QuizReview';

type Phase = 'loading' | 'scope' | 'quiz' | 'review';

interface SessionData {
  _id: string;
  keyword: string;
  difficulty: 'easy' | 'medium' | 'hard';
  mode: 'free' | 'multiple-choice';
  totalQuestions: number;
  status: string;
  messages: ChatMessage[];
}

// AIの最後のメッセージから四択の選択肢を抽出する
function extractChoices(text: string): string[] {
  const lines = text.split('\n');
  const choices = lines
    .map((l) => l.trim())
    .filter((l) => /^[A-D][.．）)]\s+.+/.test(l));
  return choices.length >= 4 ? choices.slice(0, 4) : [];
}

// ストリームのセンチネルパターン
const STATUS_PATTERN = /\n__STATUS:(\w+)__/;
const ERROR_PATTERN = /\n__ERROR__/;

export default function QuizPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = use(params);
  const router = useRouter();

  const [session,          setSession]          = useState<SessionData | null>(null);
  const [messages,         setMessages]         = useState<ChatMessage[]>([]);
  const [streamingText,    setStreamingText]    = useState('');
  const [isStreaming,      setIsStreaming]       = useState(false);
  const [phase,            setPhase]            = useState<Phase>('loading');
  const [score,            setScore]            = useState(0);
  const [currentQuestion,  setCurrentQuestion]  = useState(0);
  const [choices,          setChoices]          = useState<string[]>([]);
  const [initSent,         setInitSent]         = useState(false);
  const [fetchError,       setFetchError]       = useState(false);

  // セッション情報を取得
  useEffect(() => {
    fetch(`/api/session/${sessionId}`)
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((data: SessionData) => {
        setSession(data);
        if (data.messages?.length > 0) {
          // 既存メッセージを復元（センチネル除去）
          setMessages(
            data.messages.map((m) => ({
              ...m,
              content: m.content
                .replace(STATUS_PATTERN, '')
                .replace(ERROR_PATTERN, '')
                .trim(),
            }))
          );
          setPhase(data.status as Phase);
        } else {
          setPhase('scope');
        }
      })
      .catch((err) => {
        console.error('[session fetch]', err);
        setFetchError(true);
      });
  }, [sessionId]);

  // sendMessage（useCallbackでinitSend用にも使う）
  const sendMessage = useCallback(
    async (text: string) => {
      if (!session) return;
      setIsStreaming(true);

      // ユーザーメッセージを画面に追加
      const userMsg: ChatMessage = { role: 'user', content: text };
      setMessages((prev) => [...prev, userMsg]);

      // クイズフェーズ中は問題番号をインクリメント
      if (phase === 'quiz') {
        setCurrentQuestion((prev) => prev + 1);
      }

      try {
        const res = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, userMessage: text }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error ?? `HTTP ${res.status}`);
        }
        if (!res.body) throw new Error('レスポンスボディがありません');

        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let fullText = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          const chunk = decoder.decode(value, { stream: true });
          fullText += chunk;
          // センチネルを除いた部分だけをストリーミング表示
          setStreamingText(
            fullText.replace(STATUS_PATTERN, '').replace(ERROR_PATTERN, '').trimEnd()
          );
        }

        // エラーセンチネルを検出
        if (ERROR_PATTERN.test(fullText)) {
          throw new Error(fullText.replace(ERROR_PATTERN, '').replace(STATUS_PATTERN, '').trim());
        }

        // センチネルからフェーズを取得
        const statusMatch = fullText.match(STATUS_PATTERN);
        const cleanText = fullText.replace(STATUS_PATTERN, '').trim();
        const newStatus = statusMatch ? (statusMatch[1] as Phase) : phase;

        // フェーズを更新
        if (newStatus !== phase) setPhase(newStatus);

        // クイズフェーズで正解を検出（「不正解」は除外）→ スコア加算
        const isCorrect = /→\s*正解/.test(cleanText) || /^正解[！!]/.test(cleanText);
        if ((phase === 'quiz' || newStatus === 'quiz') && isCorrect) {
          setScore((prev) => prev + 10);
        }

        // 四択モードの選択肢を抽出
        if (session.mode === 'multiple-choice') {
          setChoices(extractChoices(cleanText));
        }

        // AIメッセージを追加
        setMessages((prev) => [...prev, { role: 'assistant', content: cleanText }]);
      } catch (err) {
        console.error(err);
        setMessages((prev) => [
          ...prev,
          { role: 'assistant', content: 'エラーが発生しました。もう一度お試しください。' },
        ]);
      } finally {
        setStreamingText('');
        setIsStreaming(false);
      }
    },
    [session, sessionId, phase]
  );

  // セッション取得後、メッセージが空なら自動でスコープ質問を開始
  useEffect(() => {
    if (session && phase === 'scope' && messages.length === 0 && !initSent) {
      setInitSent(true);
      sendMessage(`「${session.keyword}」のクイズを始めます！`);
    }
  }, [session, phase, messages.length, initSent, sendMessage]);

  // フェッチエラー画面
  if (fetchError) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <p className="text-4xl">⚠️</p>
          <p className="text-white font-semibold">セッションの読み込みに失敗しました</p>
          <p className="text-gray-400 text-sm">セッションIDが無効か、有効期限が切れています。</p>
          <button
            onClick={() => router.push('/')}
            className="mt-2 px-6 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition"
          >
            トップへ戻る
          </button>
        </div>
      </div>
    );
  }

  // ローディング画面
  if (phase === 'loading' || !session) {
    return (
      <div className="min-h-screen bg-gray-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm">読み込み中...</p>
        </div>
      </div>
    );
  }

  // 振り返り画面
  if (phase === 'review') {
    const reviewMsg = messages.findLast((m) => m.role === 'assistant');
    return (
      <QuizReview
        reviewText={reviewMsg?.content ?? ''}
        score={score}
        totalQuestions={session.totalQuestions}
        keyword={session.keyword}
        onPlayAgain={() => router.push('/')}
        onNewTopic={() => router.push('/')}
      />
    );
  }

  // クイズ・スコープ画面
  const lastAiMessage = [...messages].reverse().find((m) => m.role === 'assistant');
  const currentChoices =
    session.mode === 'multiple-choice' && phase === 'quiz'
      ? (choices.length > 0 ? choices : (lastAiMessage ? extractChoices(lastAiMessage.content) : []))
      : [];

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      <div className="w-full max-w-2xl mx-auto flex flex-col h-screen p-4 gap-4">

        {/* ヘッダー */}
        <div className="flex items-center justify-between pt-2">
          <button
            onClick={() => router.push('/')}
            className="text-gray-500 hover:text-gray-300 text-sm transition"
          >
            ← 戻る
          </button>
          <span className={`text-xs px-3 py-1 rounded-full font-medium
            ${phase === 'scope'
              ? 'bg-amber-900 text-amber-300'
              : 'bg-indigo-900 text-indigo-300'}`}>
            {phase === 'scope' ? '📋 テーマ設定中' : '🎮 クイズ中'}
          </span>
        </div>

        {/* スコアボード（クイズフェーズのみ） */}
        {phase === 'quiz' && (
          <ScoreBoard
            keyword={session.keyword}
            difficulty={session.difficulty}
            score={score}
            currentQuestion={currentQuestion}
            totalQuestions={session.totalQuestions}
          />
        )}

        {/* チャットウィンドウ */}
        <ChatWindow
          messages={messages}
          streamingText={streamingText}
          isStreaming={isStreaming}
        />

        {/* 入力エリア */}
        <div className="pb-2 space-y-2">
          {currentChoices.length > 0 ? (
            <ChoiceButtons
              choices={currentChoices}
              onSelect={(choice) => {
                setChoices([]);
                sendMessage(choice);
              }}
              disabled={isStreaming}
            />
          ) : (
            <ChatInput
              onSend={sendMessage}
              disabled={isStreaming}
              placeholder={phase === 'scope' ? 'AIへの回答を入力...' : '答えを入力...'}
            />
          )}
        </div>

      </div>
    </div>
  );
}
