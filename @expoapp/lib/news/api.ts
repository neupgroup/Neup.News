export type NewsArticle = {
  slug: string;
  title: string;
  excerpt: string | null;
  summary: string | null;
  content: string;
  language: string;
  accountId: string;
  status: string;
  publishedOn?: string;
  lastUpdated: string;
  featuredImage?: string;
  tags: string[];
  author?: { id: string; name: string; avatarUrl: string };
};

type ApiEnvelope<T> = { success: boolean; result?: T; error?: { code: string; description: string } };

// Resolve the site API origin configured for this Expo app.
function apiOrigin(): string {
  return (process.env.EXPO_PUBLIC_NEWS_API_URL ?? '').replace(/\/$/, '');
}

// Call the site's news API and surface its documented failure response.
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const origin = apiOrigin();
  if (!origin) throw new Error('Set EXPO_PUBLIC_NEWS_API_URL to your Neup.News site URL.');
  const response = await fetch(`${origin}/bridge/api/v1${path}`, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...init?.headers },
  });
  const payload = await response.json() as ApiEnvelope<T> & T;
  if (!response.ok || payload.success === false) {
    throw new Error(payload.error?.description ?? 'The news service could not complete this request.');
  }
  return payload.result !== undefined ? payload.result as T : payload as T;
}

// Load a page of published or draft stories for the management screen.
export function listManagedNews(status: 'all' | 'published' | 'draft', offset = 0): Promise<{ articles: NewsArticle[]; limit: number; offset: number }> {
  const query = new URLSearchParams({ limit: '30', offset: String(offset) });
  if (status !== 'all') query.set('status', status);
  return request<{ articles: NewsArticle[]; limit: number; offset: number }>(`/manage/news?${query.toString()}`);
}

// Load one complete article by its canonical slug for the reader screen.
export function getNewsArticle(slug: string): Promise<NewsArticle> {
  return request<NewsArticle>(`/news/${encodeURIComponent(slug)}`);
}

// Save a story as a draft or publish it immediately.
export function createNews(input: Pick<NewsArticle, 'title' | 'content'> & Partial<Pick<NewsArticle, 'excerpt' | 'summary' | 'language' | 'featuredImage' | 'tags'>>, publish: boolean): Promise<{ slug: string }> {
  return request<{ slug: string }>('/news', { method: 'POST', body: JSON.stringify({ ...input, publish }) });
}

// Update an existing story and its publication state.
export function updateNews(slug: string, input: Partial<NewsArticle> & { publish?: boolean }): Promise<{ slug: string }> {
  return request<{ slug: string }>(`/news/${encodeURIComponent(slug)}`, { method: 'PUT', body: JSON.stringify(input) });
}

// Remove an article after the user confirms the action.
export async function deleteNews(slug: string): Promise<void> {
  await request<unknown>(`/news/${encodeURIComponent(slug)}`, { method: 'DELETE' });
}
