import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 30;
import { connectDB } from '@/lib/mongodb';
import Session from '@/models/Session';

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await connectDB();

    const session = await Session.findById(id).lean();

    if (!session) {
      return NextResponse.json({ error: 'セッションが見つかりません' }, { status: 404 });
    }

    return NextResponse.json(session);
  } catch (error) {
    console.error('[GET /api/session/[id]]', error);
    return NextResponse.json({ error: 'セッションの取得に失敗しました' }, { status: 500 });
  }
}
