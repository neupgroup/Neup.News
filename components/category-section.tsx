import Link from 'next/link';
import Image from 'next/image';
import type { ArticleView } from '@/types';

type CategorySectionProps = {
  title: string;
  articles: ArticleView[];
  tag?: string;
  category?: string;
};

export function CategorySection({ title, articles, tag, category }: CategorySectionProps) {
  if (!articles || articles.length === 0) {
    return null;
  }

  const linkHref = tag ? `/topics/tag/${tag}` : category ? `/topics/${category}` : '/';

  return (
    <div className="rounded-lg bg-card p-4">
      <Link href={linkHref} className="text-xl font-bold text-primary mb-4 flex items-center cursor-pointer hover:text-primary/80">
        {title}
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 ml-1"><path d="m9 18 6-6-6-6"/></svg>
      </Link>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {articles.map((article) => (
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
  );
}
