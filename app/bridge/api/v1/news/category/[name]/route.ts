'use server';
import {NextResponse} from 'next/server';
import { listPostsByCategory } from '@/lib/db';


export async function GET(
  request: Request,
  {params}: {params: Promise<{name: string}>}
) {
  try {
    const {name} = await params;

    if (!name) {
      return NextResponse.json(
        {message: 'Category name is required'},
        {status: 400}
      );
    }

    const posts = await listPostsByCategory(name, true);

    return NextResponse.json(posts);
  } catch (error) {
    console.error('Error fetching news by category:', error);
    return NextResponse.json(
      {message: 'Internal Server Error'},
      {status: 500}
    );
  }
}
