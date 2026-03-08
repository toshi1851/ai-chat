import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 30;
import { connectDB } from '@/lib/mongodb';
import Session from '@/models/Session';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { keyword, difficulty, mode, totalQuestions } = body;

    const VALID_DIFFICULTIES = ['easy', 'medium', 'hard'];
    const VALID_MODES = ['free', 'multiple-choice'];
    const VALID_COUNTS = [5, 10, 15, 20];

    if (!keyword || typeof keyword !== 'string' || keyword.trim().length === 0) {
      return NextResponse.json({ error: 'keyword は必須です' }, { status: 400 });
    }
    if (keyword.trim().length > 100) {
      return NextResponse.json({ error: 'keyword は100文字以内にしてください' }, { status: 400 });
    }
    if (!VALID_DIFFICULTIES.includes(difficulty)) {
      return NextResponse.json({ error: 'difficulty は easy / medium / hard のいずれかです' }, { status: 400 });
    }
    if (!VALID_MODES.includes(mode)) {
      return NextResponse.json({ error: 'mode は free / multiple-choice のいずれかです' }, { status: 400 });
    }
    if (!VALID_COUNTS.includes(Number(totalQuestions))) {
      return NextResponse.json({ error: 'totalQuestions は 5, 10, 15, 20 のいずれかです' }, { status: 400 });
    }

    await connectDB();

    const session = await Session.create({
      keyword,
      difficulty,
      mode,
      totalQuestions,
      status: 'scope',
    });

    return NextResponse.json({ sessionId: session._id.toString() }, { status: 201 });
  } catch (error) {
    console.error('[POST /api/session]', error);
    return NextResponse.json({ error: 'セッションの作成に失敗しました' }, { status: 500 });
  }
}
