import { SearchResultsPage } from '@/components/search-results-page';

type SearchPageProps = {
  searchParams: Promise<{ q?: string }>;
};

// Read the search query from the URL.
async function getSearchQuery(searchParams: SearchPageProps['searchParams']) {
  const params = await searchParams;
  return params.q?.trim() ?? '';
}

// Render search results using the query parameter.
export default async function SearchPage({ searchParams }: SearchPageProps) {
  const query = await getSearchQuery(searchParams);
  return <SearchResultsPage query={query} />;
}
