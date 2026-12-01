'use client';

import Image from 'next/image';
import type { ArticleView } from '@/types';

type ArticleCardProps = {
  article: ArticleView;
  onSummarize: (article: ArticleView) => void;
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
          <p className="text-xs text-muted-foreground mb-1">{article.author?.name ?? 'Unknown Author'}</p>
          <p className="font-semibold leading-snug group-hover:text-primary transition-colors">{article.title}</p>
        </div>
        {article.featuredImage ? <div className="relative h-20 w-20 flex-shrink-0 rounded-lg overflow-hidden">
          <Image
            src={article.featuredImage}
            alt={article.title}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div> : null}
      </div>
    );
}
