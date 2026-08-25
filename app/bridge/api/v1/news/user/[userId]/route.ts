'use server';
import {NextResponse} from 'next/server';
import { listPostsByUser } from '@/lib/db';


export async function GET(
  request: Request,
  {params}: {params: Promise<{userId: string}>}
) {
  try {
    const {userId} = await params;

    if (!userId) {
      return NextResponse.json(
        {message: 'User ID is required'},
        {status: 400}
      );
    }

    const posts = await listPostsByUser(userId, true);

    return NextResponse.json(posts);
  } catch (error) {
    console.error('Error fetching news by user:', error);
    return NextResponse.json(
      {message: 'Internal Server Error'},
      {status: 500}
    );
  }
}
