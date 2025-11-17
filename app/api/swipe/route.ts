import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { createSwipe } from '@/lib/matches';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const decoded = verifyToken(token);
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const body = await request.json();
    const { swipedId, direction } = body;

    if (!swipedId || !direction) {
      return NextResponse.json(
        { error: 'Missing swipedId or direction' },
        { status: 400 }
      );
    }

    if (direction !== 'left' && direction !== 'right') {
      return NextResponse.json(
        { error: 'Invalid direction' },
        { status: 400 }
      );
    }

    const swipe = createSwipe(decoded.userId, swipedId, direction);

    return NextResponse.json({ swipe });
  } catch (error) {
    console.error('Swipe error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
