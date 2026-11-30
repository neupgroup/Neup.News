import { notFound } from 'next/navigation';
import { ArticleCanvas } from './article-canvas';
import { getPostById } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Load an existing article when the canvas receives a post query parameter.
export default async function CanvasPage({
  searchParams,
}: {
  searchParams: Promise<{ post?: string }>;
}) {
  const { post } = await searchParams;

  if (!post) {
    return <ArticleCanvas />;
  }

  const article = await getPostById(post);

  if (!article) {
    notFound();
  }

  return <ArticleCanvas article={article} />;
}
