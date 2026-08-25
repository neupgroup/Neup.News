import { Header } from '@/components/header';
import Image from 'next/image';
import { notFound } from 'next/navigation';
import type { Post } from '@/types';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { cache } from 'react';
import { getPostByIdAndIncrementViews } from '@/lib/db';

export const dynamic = 'force-dynamic';

const getArticle = cache(async (id: string): Promise<Post | null> => {
    return getPostByIdAndIncrementViews(id);
});

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = await getArticle(slug);

  if (!article) {
    notFound();
  }

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 w-full container mx-auto px-4 py-8">
        <article className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-4">{article.title}</h1>
          <p className="text-muted-foreground text-lg mb-4">By {article.ownedBy}</p>
          {article.coverImage && (
            <div className="relative h-96 rounded-lg overflow-hidden mb-8">
              <Image
                src={article.coverImage}
                alt={article.title}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                data-ai-hint={article.imageHint}
              />
            </div>
          )}
          <div className="prose dark:prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: article.post }} />
          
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
