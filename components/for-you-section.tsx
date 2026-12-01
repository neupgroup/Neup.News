'use client';

import { useState, useEffect } from 'react';
import type { ArticleView } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@neup/components/ui/card';
import { Skeleton } from '@neup/components/ui/skeleton';
import Link from 'next/link';
import Image from 'next/image';
import { Lightbulb } from 'lucide-react';
import { recommendNextArticle } from '@/lib/recommendation';
import { logError } from '@/lib/actions/log-error';

type ForYouSectionProps = {
  allArticles: ArticleView[];
};

export function ForYouSection({ allArticles }: ForYouSectionProps) {
  const [recommendation, setRecommendation] = useState<{ title: string; reason: string } | null>(null);
  const [recommendedArticle, setRecommendedArticle] = useState<ArticleView | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getRecommendation() {
      if (allArticles.length === 0) {
        setLoading(false);
        return;
      }
      
      // Simulate reading history with the 3 most recent articles
      const readingHistory = allArticles.slice(0, 3).map(a => ({
          title: a.title,
          content: a.excerpt ?? a.summary ?? '', // Use the article summary for reading history context.
          category: a.tags[0] ?? ''
      }));

      try {
        const result = await recommendNextArticle({ readingHistory, allArticles });
        if (!result) {
          setRecommendedArticle(null);
          setRecommendation(null);
          return;
        }

        const foundArticle = allArticles.find(a => a.title === result.recommendedArticleTitle) || null;

        setRecommendation({ title: result.recommendedArticleTitle, reason: result.reason });
        setRecommendedArticle(foundArticle);
      } catch (error) {
        const caughtError = error instanceof Error ? error : new Error(String(error));
        await logError({ message: caughtError.message, stack: caughtError.stack, context: 'article recommendation' });
      } finally {
        setLoading(false);
      }
    }

    getRecommendation();
  }, [allArticles]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>For You</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Skeleton className="h-32 w-32 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-6 w-3/4" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!recommendedArticle) {
    return null; // Don't render the section if no recommendation was found
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>For You</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex flex-col sm:flex-row gap-6 items-start">
            {recommendedArticle.featuredImage && (
                <Link href={`/story/${recommendedArticle.slug}`} className="block w-full sm:w-48 flex-shrink-0">
                    <div className="relative h-48 sm:h-32 w-full rounded-lg overflow-hidden group">
                         <Image
                            src={recommendedArticle.featuredImage}
                            alt={recommendedArticle.title}
                            fill
                            className="object-cover group-hover:scale-105 transition-transform"
                            sizes="(max-width: 640px) 100vw, 192px"
                        />
                    </div>
                </Link>
            )}
            <div className="flex-1">
                <Link href={`/story/${recommendedArticle.slug}`} className="hover:underline">
                    <h3 className="font-bold text-xl mb-2">{recommendedArticle.title}</h3>
                </Link>
                <div className="flex items-start gap-2 text-sm text-muted-foreground bg-accent/50 p-3 rounded-md">
                   <Lightbulb className="h-4 w-4 mt-0.5 flex-shrink-0 text-primary" />
                   <p>{recommendation?.reason}</p>
                </div>
            </div>
        </div>
      </CardContent>
    </Card>
  );
}
