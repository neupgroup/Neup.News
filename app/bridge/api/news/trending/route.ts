import { NextResponse } from 'next/server';
import { listTrendingPosts } from '@/lib/db';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const vendorId = searchParams.get('vendorId');
    
    const posts = await listTrendingPosts({ userId, vendorId, hours: 24, limit: 20 });

    return NextResponse.json(posts);

  } catch (error) {
    console.error('Error fetching trending news:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
