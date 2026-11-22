import { notFound } from 'next/navigation';
import type { Post } from '@/types';
import { EditNewsForm } from '@/components/manage/news/edit-form';
import { getPostById } from '@/lib/db';

export const dynamic = 'force-dynamic';

async function getArticle(id: string): Promise<Post | null> {
  return getPostById(id);
}

export default async function EditNewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const article = await getArticle(id);

  if (!article) {
    notFound();
  }

  return <EditNewsForm article={article} />;
}
