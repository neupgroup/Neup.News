import { SearchResultsPage } from '@/components/search-results-page';

type SearchTermPageProps = {
  params: Promise<{ term: string }>;
};

// Render search results for a term in the URL path.
export default async function SearchTermPage({ params }: SearchTermPageProps) {
  const { term } = await params;
  return <SearchResultsPage query={term.trim()} />;
}
