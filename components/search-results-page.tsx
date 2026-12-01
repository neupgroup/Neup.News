import Image from 'next/image';
import Link from 'next/link';
import { Card, CardContent } from '@neup/components/ui/card';
import { listArticles } from '@/lib/db';
import { SearchForm } from '@/components/search-form';

type SearchResultsPageProps = {
  query: string;
};

// Find published articles whose searchable text contains the query.
async function searchArticles(query: string) {
  if (!query) return [];
  const articles = await listArticles();
  const normalizedQuery = query.toLocaleLowerCase();
  return articles.filter((article) => [
    article.title,
    article.excerpt,
    article.summary,
    article.author?.name,
    ...article.tags,
  ].some((value) => value?.toLocaleLowerCase().includes(normalizedQuery)));
}

// Render search controls and matching published stories.
export async function SearchResultsPage({ query }: SearchResultsPageProps) {
  const articles = await searchArticles(query);

  return (
    <main className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 md:px-8">
      <header className="grid gap-1">
        <h1 className="text-3xl font-bold md:text-4xl">Search</h1>
        <p className="text-muted-foreground">Find news by topic, location, publisher, or author.</p>
      </header>

      <SearchForm initialQuery={query} />

      {query ? (
        <section className="mt-8 max-w-4xl" aria-live="polite">
          <h2 className="mb-4 text-lg font-semibold">
            {articles.length ? `${articles.length} results for “${query}”` : `No results for “${query}”`}
          </h2>
          <div className="space-y-3">
            {articles.map((article) => (
              <Link key={article.slug} href={`/story/${article.slug}`} className="block">
                <Card className="transition-colors hover:bg-accent/50">
                  <CardContent className="flex items-start gap-4 p-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-muted-foreground">{article.author?.name ?? 'Unknown Author'}</p>
                      <h3 className="mt-1 font-semibold leading-snug">{article.title}</h3>
                      {article.excerpt ? <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{article.excerpt}</p> : null}
                    </div>
                    {article.featuredImage ? (
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-md">
                        <Image src={article.featuredImage} alt="" fill sizes="80px" className="object-cover" />
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ) : (
        <p className="mt-8 text-sm text-muted-foreground">Enter a search term to find published news.</p>
      )}
    </main>
  );
}
