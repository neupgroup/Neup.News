'use client';

import Image from 'next/image';
import type { Article } from '@/types';

type ArticleCardProps = {
  article: Article;
  onSummarize: (article: Article) => void;
};

export function ArticleCard({
  article,
  onSummarize,
}: ArticleCardProps) {
    return (
      <div 
        className="flex items-start justify-between gap-4 py-4 border-b border-border/20 cursor-pointer group"
        onClick={() => onSummarize(article)}
      >
        <div className="flex-1">
          <p className="text-xs text-muted-foreground mb-1">{article.vendor}</p>
          <p className="font-semibold leading-snug group-hover:text-primary transition-colors">{article.title}</p>
        </div>
        <div className="relative h-20 w-20 flex-shrink-0 rounded-lg overflow-hidden">
          <Image
            src={article.imageUrl}
            alt={article.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            data-ai-hint={article.imageHint}
          />
        </div>
      </div>
    );
}
