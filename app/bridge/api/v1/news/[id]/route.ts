'use server';
import {NextResponse} from 'next/server';
import { deletePost, getPostById, updatePost } from '@/lib/db';
import { logError } from '@/lib/actions/log-error';

export async function GET(
  request: Request,
  {params}: {params: Promise<{id: string}>}
) {
  try {
    const {id} = await params;

    if (!id) {
      return NextResponse.json(
        {message: 'Article ID is required'},
        {status: 400}
      );
    }

    const post = await getPostById(id, true);

    if (!post) {
      return NextResponse.json({message: 'Article not found'}, {status: 404});
    }

    return NextResponse.json(post);
  } catch (error) {
    const caughtError = error instanceof Error ? error : new Error(String(error));
    await logError({ message: caughtError.message, stack: caughtError.stack, context: 'GET /bridge/api/v1/news/[id]' });
    return NextResponse.json(
      {message: 'Internal Server Error'},
      {status: 500}
    );
  }
}


export async function PUT(
  request: Request,
  {params}: {params: Promise<{id: string}>}
) {
  try {
    const {id} = await params;
    const body = await request.json();

    if (!id) {
      return NextResponse.json(
        {message: 'Article ID is required'},
        {status: 400}
      );
    }

    const existingPost = await getPostById(id);

    if (!existingPost) {
      return NextResponse.json({message: 'Article not found'}, {status: 404});
    }

    const { publish, ...updateData } = body;
    await updatePost(id, {
      ...updateData,
      publish,
      publishedOn:
        publish === true
          ? body.publishedOn
            ? new Date(body.publishedOn)
            : existingPost.publishedOn ?? new Date()
          : null,
    });

    return NextResponse.json({message: 'Article updated successfully', id});

  } catch (error) {
    const caughtError = error instanceof Error ? error : new Error(String(error));
    await logError({ message: caughtError.message, stack: caughtError.stack, context: 'PUT /bridge/api/v1/news/[id]' });
    return NextResponse.json(
      {message: 'Internal Server Error'},
      {status: 500}
    );
  }
}

export async function DELETE(
  request: Request,
  {params}: {params: Promise<{id: string}>}
) {
    try {
        const {id} = await params;

        if (!id) {
            return NextResponse.json({message: 'Article ID is required'}, {status: 400});
        }

        const deleted = await deletePost(id);

        if (!deleted) {
            return NextResponse.json({message: 'Article not found'}, {status: 404});
        }

        return NextResponse.json({message: 'Article deleted successfully'});

    } catch (error) {
        const caughtError = error instanceof Error ? error : new Error(String(error));
        await logError({ message: caughtError.message, stack: caughtError.stack, context: 'DELETE /bridge/api/v1/news/[id]' });
        return NextResponse.json({message: 'Internal Server Error'}, {status: 500});
    }
}
