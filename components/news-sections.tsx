'use client';

import Image from 'next/image';
import Link from 'next/link';

import type { ArticleView } from '@/types';
import { Separator } from '@neup/components/ui/separator';


type NewsSectionsProps = {
  topStories: ArticleView[];
};

export function NewsSections({ topStories }: NewsSectionsProps) {
  if (!topStories || topStories.length === 0) {
    return (
      <div className="rounded-lg bg-card p-4 text-center text-muted-foreground">
        No stories available right now. Check back later!
      </div>
    );
  }

  const featuredStory = topStories[0];
  const relatedStories = topStories.slice(1, 4);
  const otherTopStories = topStories.slice(4, 6);

  return (
    <div>
      {featuredStory && (
        <div className="rounded-lg bg-card">
          <Link href="/topics/top-stories" className="text-xl font-bold text-primary mb-4 flex items-center cursor-pointer hover:text-primary/80">
            Top Stories
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 ml-1"><path d="m9 18 6-6-6-6"/></svg>
          </Link>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Link key={featuredStory.slug} href={`/story/${featuredStory.slug}`} className="group cursor-pointer">
              {featuredStory.featuredImage && (
                <div className="relative h-64 md:h-80 rounded-lg overflow-hidden mb-4">
                  <Image
                    src={featuredStory.featuredImage}
                    alt={featuredStory.title}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    data-ai-hint="sunset heart hands"
                  />
                </div>
              )}
              <h3 className="text-[1.7rem] font-normal tracking-tight group-hover:underline">{featuredStory.title}</h3>
            </Link>
            <div>
              <div className="space-y-4">
                {relatedStories.map((article) => (
                  <Link key={article.slug} href={`/story/${article.slug}`} className="group cursor-pointer">
                    <div className="flex items-center gap-2 mb-1 text-sm text-muted-foreground">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2 2Z" /><path d="M15 2v20" /><path d="M15 7h-5" /></svg>
                      <span>{article.author?.name ?? 'Unknown Author'}</span>
                    </div>
                    <p className="text-lg font-normal tracking-tight group-hover:underline">{article.title}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
          {otherTopStories.length > 0 && <Separator className="my-6" />}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {otherTopStories.map((article) => (
               <Link key={article.slug} href={`/story/${article.slug}`} className="group cursor-pointer">
                <div className="flex items-start gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1 text-sm text-muted-foreground">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2 2Z" /><path d="M15 2v20" /><path d="M15 7h-5" /></svg>
                      <span>{article.author?.name ?? 'Unknown Author'}</span>
                    </div>
                    <p className="text-lg font-normal tracking-tight group-hover:underline">{article.title}</p>
                  </div>
                  {article.featuredImage && (
                    <div className="relative h-24 w-24 flex-shrink-0 rounded-lg overflow-hidden">
                      <Image
                        src={article.featuredImage}
                        alt={article.title}
                        fill
                        className="object-cover"
                        sizes="96px"
                      />
                    </div>
                  )}
                </div>
               </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
