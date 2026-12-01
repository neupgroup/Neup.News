import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ArticleView } from '@/types';
import { ucFirst } from '@/lib/utils';
import { listArticlesByCategory, listArticlesByTag, listRecentArticles } from '@/lib/db';

export const dynamic = 'force-dynamic';

const categoryMap: Record<string, string> = {
    'top-stories': 'Top Stories',
    'local': 'Local News',
    'politics': 'Politics',
    'economy': 'Economy',
};

async function getArticles({ type, value }: { type: 'category' | 'tag' | 'general', value?: string }) {
    if (type === 'category' && value) {
        return listArticlesByCategory(value);
    }

    if (type === 'tag' && value) {
        return listArticlesByTag(value);
    }

    return listRecentArticles(10);
}

export default async function TopicPage({ params }: { params: Promise<{ slug: string[] }> }) {
    const { slug } = await params;
    const [type, value] = slug;

    let topicName = '';
    let articles: ArticleView[] = [];

    if (type === 'tag' && value) {
        topicName = `Topic: ${ucFirst(value)}`;
        articles = await getArticles({ type: 'tag', value: ucFirst(value) });
    } else if (categoryMap[type]) {
        topicName = categoryMap[type];
        articles = await getArticles({ type: 'category', value: ucFirst(type) });
    } else if (type === 'top-stories') {
        topicName = 'Top Stories';
        articles = await getArticles({ type: 'general' });
    } else {
        notFound();
    }
    
    return (
        <div className="flex flex-col min-h-screen bg-background">
            <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-8 sm:px-6 md:px-8">
                <h1 className="text-3xl font-bold mb-6">{topicName}</h1>
                {articles.length === 0 ? (
                    <p className="text-muted-foreground">No articles found for this topic.</p>
                ) : (
                    <div className="grid gap-8">
                        {articles.map(article => (
                            <Link key={article.slug} href={`/story/${article.slug}`} className="group grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                                <div className="md:col-span-3">
                                    <p className="text-sm text-muted-foreground mb-2">{article.author?.name ?? 'Unknown Author'}</p>
                                    <h2 className="text-xl font-semibold group-hover:underline">{article.title}</h2>
                                    <p className="text-muted-foreground mt-2 hidden md:block">{article.excerpt?.substring(0, 150)}...</p>
                                </div>
                                {article.featuredImage &&
                                <div className="relative h-32 md:h-full w-full rounded-lg overflow-hidden">
                                    <Image
                                        src={article.featuredImage}
                                        alt={article.title}
                                        fill
                                        className="object-cover"
                                        sizes="(max-width: 768px) 100vw, 25vw"
                                    />
                                </div>
                                }
                            </Link>
                        ))}
                    </div>
                )}
            </main>
        </div>
    );
}
