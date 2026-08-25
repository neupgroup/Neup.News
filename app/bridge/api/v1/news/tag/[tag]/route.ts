'use server';
import {NextResponse} from 'next/server';
import { ucFirst } from '@/lib/utils';
import { listPostsByTag } from '@/lib/db';

export async function GET(
  request: Request,
  {params}: {params: Promise<{tag: string}>}
) {
  try {
    const {tag} = await params;

    if (!tag) {
      return NextResponse.json(
        {message: 'Tag is required'},
        {status: 400}
      );
    }
    
    // Capitalize the first letter of the tag to match the casing in the database
    const formattedTag = ucFirst(tag);

    const posts = await listPostsByTag(formattedTag, true);

    return NextResponse.json(posts);
  } catch (error) {
    console.error('Error fetching news by tag:', error);
    return NextResponse.json(
      {message: 'Internal Server Error'},
      {status: 500}
    );
  }
}
