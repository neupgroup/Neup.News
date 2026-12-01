import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { ArticleView } from '@/types';
import { Badge } from '@neup/components/ui/badge';
import Link from 'next/link';
import { cache } from 'react';
import { getArticleBySlugForView } from '@/lib/db';

export const dynamic = 'force-dynamic';

const getArticle = cache(async (id: string): Promise<ArticleView | null> => {
    return getArticleBySlugForView(id);
});

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) {
    notFound();
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6 md:px-8">
        <article className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">{article.title}</h1>
          <p className="text-muted-foreground text-lg mb-4">By {article.author?.name ?? 'Unknown Author'}</p>
          {article.featuredImage && (
            <div className="relative h-96 rounded-lg overflow-hidden mb-8">
              <Image
                src={article.featuredImage}
                alt={article.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
            </div>
          )}
          <div className="prose dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: article.content }} />
          
          {article.tags && article.tags.length > 0 && (
            <div className="mt-12">
              <h3 className="text-lg font-semibold mb-2">Related Topics</h3>
              <div className="flex flex-wrap gap-2">
                {article.tags.map(tag => (
                   <Link key={tag} href={`/topics/tag/${tag.toLowerCase()}`}>
                    <Badge variant="outline" className="cursor-pointer hover:bg-accent">{tag}</Badge>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </article>
      </main>
    </div>
  );
}
