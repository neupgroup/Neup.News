import { NextResponse } from 'next/server';
import { listPostsByAccount } from '@/lib/db';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ accountId: string }> }
) {
  try {
    const { accountId } = await params;
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const tag = searchParams.get('tag');


    if (!accountId) {
      return NextResponse.json({ message: 'Account ID is required' }, { status: 400 });
    }
    const posts = await listPostsByAccount(accountId, { category, tag });

    return NextResponse.json(posts);

  } catch (error) {
    console.error('Error fetching account news:', error);
    return NextResponse.json({ message: 'Internal Server Error' }, { status: 500 });
  }
}
