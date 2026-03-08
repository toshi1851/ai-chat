import { NextRequest } from 'next/server';

// Vercel Serverless Function のタイムアウトを60秒に設定（ストリーミング対応）
export const maxDuration = 60;
import Anthropic from '@anthropic-ai/sdk';
import { connectDB } from '@/lib/mongodb';
import Session from '@/models/Session';
import {
  buildScopeSystemPrompt,
  buildQuizSystemPrompt,
} from '@/lib/prompts';
import type { IMessage } from '@/models/Session';
import anthropic, { CLAUDE_MODEL } from '@/lib/claude';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { sessionId, userMessage } = body;

    if (!sessionId || !userMessage) {
      return new Response(
        JSON.stringify({ error: 'sessionId と userMessage は必須です' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    await connectDB();

    const session = await Session.findById(sessionId);
    if (!session) {
      return new Response(
        JSON.stringify({ error: 'セッションが見つかりません' }),
        { status: 404, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // ユーザーメッセージを履歴に追加
    session.messages.push({ role: 'user', content: userMessage, timestamp: new Date() });

    // フェーズに応じたシステムプロンプトを構築
    const systemPrompt =
      session.status === 'scope'
        ? buildScopeSystemPrompt(session.keyword)
        : buildQuizSystemPrompt({
            keyword: session.keyword,
            scope: session.scope,
            difficulty: session.difficulty,
            mode: session.mode,
            totalQuestions: session.totalQuestions,
          });

    // Anthropic API に渡す messages 形式に変換
    const apiMessages: Anthropic.MessageParam[] = (session.messages as IMessage[]).map((m) => ({
      role: m.role,
      content: m.content,
    }));

    // ストリーミングレスポンスを ReadableStream で返す
    const abortController = new AbortController();
    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        let fullText = '';

        try {
          const anthropicStream = anthropic.messages.stream(
            {
              model: CLAUDE_MODEL,
              max_tokens: 2048,
              system: systemPrompt,
              messages: apiMessages,
            },
            { signal: abortController.signal }
          );

          anthropicStream.on('text', (textDelta) => {
            fullText += textDelta;
            controller.enqueue(encoder.encode(textDelta));
          });

          await anthropicStream.done();

          // AIメッセージを履歴に保存
          session.messages.push({
            role: 'assistant',
            content: fullText,
            timestamp: new Date(),
          });

          // scope→quiz 遷移:
          // messages[0]=auto-trigger(user), messages[1]=AI scope質問, messages[2]=user scope回答
          // ユーザーが実際にスコープを回答した時点（length >= 3）で遷移
          if (session.status === 'scope' && session.messages.length >= 3) {
            session.scope = userMessage;
            session.status = 'quiz';
          }

          // QUIZ_END を検出したらレビューステータスへ遷移
          if (fullText.includes('QUIZ_END')) {
            session.status = 'review';
          }

          await session.save();

          // フロントがフェーズ遷移を検知できるようステータスセンチネルをストリーム末尾に追加
          controller.enqueue(encoder.encode(`\n__STATUS:${session.status}__`));
        } catch (err) {
          console.error('[chat stream error]', err);
          // セッションを保存できていない場合に備えてロールバック
          session.messages.pop(); // AIメッセージがあれば除去
          try { await session.save(); } catch (_) { /* ignore */ }
          controller.enqueue(
            encoder.encode('\n\n__ERROR__エラーが発生しました。もう一度お試しください。')
          );
        } finally {
          controller.close();
        }
      },
      cancel() {
        abortController.abort();
      },
    });

    return new Response(stream, {
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'X-Session-Status': session.status,
        'Cache-Control': 'no-cache',
      },
    });
  } catch (error) {
    console.error('[POST /api/chat]', error);
    return new Response(
      JSON.stringify({ error: 'チャットの処理に失敗しました' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
