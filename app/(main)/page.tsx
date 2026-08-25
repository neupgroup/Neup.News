import Image from 'next/image';
import { Header } from '@/components/header';
import { NewsSections } from '@/components/news-sections';
import Link from 'next/link';
import type { Post } from '@/types';
import { ForYouSection } from '@/components/for-you-section';
import { Badge } from '@/components/ui/badge';
import { CategorySection } from '@/components/category-section';
import { listPosts } from '@/lib/db';

export const dynamic = 'force-dynamic';

async function getArticles() {
    return listPosts();
}


export default async function Home() {
  const articles = await getArticles();
  const topStories = articles.slice(0, 5);
  const localNews = articles.filter(a => a.category === 'Local').slice(0, 4);
  const technologyNews = articles.filter(a => a.tags?.map(t => t.toLowerCase()).includes('technology')).slice(0, 4);


  // In a real app, you might query this from a separate collection or aggregate it.
  const trendingTags = ['Technology', 'Health', 'Travel', 'Nepal', 'Business'];

  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <main className="flex-1 w-full container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 lg:gap-8">
          <div className="lg:col-span-2 space-y-8">
            <NewsSections topStories={topStories} />
            <CategorySection title="Technology" articles={technologyNews} tag="technology" />
            <ForYouSection allArticles={articles} />
          </div>
          <aside className="space-y-8">
            <div className="p-4 rounded-lg bg-card">
              <Link href="/topics/local" className="text-xl font-bold text-primary flex items-center cursor-pointer hover:text-primary/80 mb-4">
                Local News
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 ml-1"><path d="m9 18 6-6-6-6"/></svg>
              </Link>
              <div className="space-y-4">
                {localNews.map((article) => (
                  <Link key={article.id} href={`/story/${article.id}`} className="flex items-start justify-between gap-4 group">
                    <div className="flex-1">
                       <div className="flex items-center gap-2 mb-1">
                         <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v14a2 2 0 0 0-2 2Z" /><path d="M15 2v20" /><path d="M15 7h-5" /></svg>
                         <p className="text-xs text-muted-foreground">{article.ownedBy}</p>
                       </div>
                       <p className="font-semibold leading-snug group-hover:underline cursor-pointer">{article.title}</p>
                    </div>
                    {article.coverImage && (
                    <div className="relative h-20 w-20 flex-shrink-0 rounded-lg overflow-hidden">
                       <Image
                         src={article.coverImage}
                         alt={article.title}
                         fill
                         className="object-cover"
                         sizes="80px"
                         data-ai-hint={article.imageHint}
                       />
                     </div>
                    )}
                  </Link>
                ))}
              </div>
            </div>
            <div className="p-4 rounded-lg bg-card">
              <h3 className="text-xl font-bold text-primary mb-4">Trending Topics</h3>
              <div className="flex flex-wrap gap-2">
                {trendingTags.map(tag => (
                  <Link key={tag} href={`/topics/tag/${tag.toLowerCase()}`}>
                    <Badge variant="secondary" className="cursor-pointer hover:bg-accent">{tag}</Badge>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}
