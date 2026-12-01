import { notFound } from 'next/navigation';
import { ArticleCanvas } from './article-canvas';
import { getArticleBySlug } from '@/lib/db';

export const dynamic = 'force-dynamic';

// Load an existing article when the canvas receives a article slug query parameter.
export default async function CanvasPage({
  searchParams,
}: {
  searchParams: Promise<{ article?: string }>;
}) {
  const { article: articleSlug } = await searchParams;

  if (!articleSlug) {
    return <ArticleCanvas />;
  }

  const article = await getArticleBySlug(articleSlug);

  if (!article) {
    notFound();
  }

  return <ArticleCanvas article={article} />;
}
