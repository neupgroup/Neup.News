'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { Button } from '@neup/components/ui/button';
import { Input } from '@neup/components/ui/input';

type SearchFormProps = {
  initialQuery: string;
};

// Submit the search term as a path segment.
export function SearchForm({ initialQuery }: SearchFormProps) {
  const router = useRouter();
  const [query, setQuery] = useState(initialQuery);

  // Navigate to the search term route when a non-empty query is submitted.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const term = query.trim();
    if (term) router.push(`/search/${encodeURIComponent(term)}`);
    else router.push('/search');
  }

  return (
    <form onSubmit={handleSubmit} className="mt-8 flex max-w-2xl gap-2">
      <Input
        aria-label="Search news"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search news"
        className="bg-secondary/50 focus:bg-background"
      />
      <Button htmlType="submit">
        <Search />
        Search
      </Button>
    </form>
  );
}
