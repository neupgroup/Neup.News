import { Header } from '@/components/header';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Post } from '@/types';
import { ucFirst } from '@/lib/utils';
import { listPostsByCategory, listPostsByTag, listRecentPosts } from '@/lib/db';

export const dynamic = 'force-dynamic';

const categoryMap: Record<string, string> = {
    'top-stories': 'Top Stories',
    'local': 'Local News',
    'politics': 'Politics',
    'economy': 'Economy',
};

async function getArticles({ type, value }: { type: 'category' | 'tag' | 'general', value?: string }) {
    if (type === 'category' && value) {
        return listPostsByCategory(value);
    }

    if (type === 'tag' && value) {
        return listPostsByTag(value);
    }

    return listRecentPosts(10);
}

export default async function TopicPage({ params }: { params: Promise<{ slug: string[] }> }) {
    const { slug } = await params;
    const [type, value] = slug;

    let topicName = '';
    let articles: Post[] = [];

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
            <Header />
            <main className="flex-1 w-full container mx-auto px-4 py-8">
                <h1 className="text-3xl font-bold mb-6">{topicName}</h1>
                {articles.length === 0 ? (
                    <p className="text-muted-foreground">No articles found for this topic.</p>
                ) : (
                    <div className="grid gap-8">
                        {articles.map(article => (
                            <Link key={article.id} href={`/story/${article.id}`} className="group grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
                                <div className="md:col-span-3">
                                    <p className="text-sm text-muted-foreground mb-2">{article.ownedBy}</p>
                                    <h2 className="text-xl font-semibold group-hover:underline">{article.title}</h2>
                                    <p className="text-muted-foreground mt-2 hidden md:block">{article.description?.substring(0, 150)}...</p>
                                </div>
                                {article.coverImage &&
                                <div className="relative h-32 md:h-full w-full rounded-lg overflow-hidden">
                                    <Image
                                        src={article.coverImage}
                                        alt={article.title}
                                        fill
                                        className="object-cover"
                                        sizes="(max-width: 768px) 100vw, 25vw"
                                        data-ai-hint={article.imageHint}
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
