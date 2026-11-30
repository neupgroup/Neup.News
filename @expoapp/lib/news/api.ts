export type NewsPost = {
  id: string;
  title: string;
  description: string;
  post: string;
  category: string;
  draftedBy: string;
  publishedOn?: string;
  createdOn: string;
  coverImage?: string;
  views: number;
  tags: string[];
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
export function listManagedNews(status: 'all' | 'published' | 'draft', offset = 0): Promise<{ posts: NewsPost[]; limit: number; offset: number }> {
  const query = new URLSearchParams({ limit: '30', offset: String(offset) });
  if (status !== 'all') query.set('status', status);
  return request<{ posts: NewsPost[]; limit: number; offset: number }>(`/manage/news?${query.toString()}`);
}

// Load one complete article by its database ID for the reader screen.
export function getNewsArticle(id: string): Promise<NewsPost> {
  return request<NewsPost>(`/news/${encodeURIComponent(id)}`);
}

// Save a story as a draft or publish it immediately.
export function createNews(input: Pick<NewsPost, 'title' | 'post'> & Partial<Pick<NewsPost, 'description' | 'category' | 'coverImage' | 'tags'>>, publish: boolean): Promise<{ id: string }> {
  return request<{ id: string }>('/news', { method: 'POST', body: JSON.stringify({ ...input, publish }) });
}

// Update an existing story and its publication state.
export function updateNews(id: string, input: Partial<NewsPost> & { publish?: boolean }): Promise<{ id: string }> {
  return request<{ id: string }>(`/news/${encodeURIComponent(id)}`, { method: 'PUT', body: JSON.stringify(input) });
}

// Remove an article after the user confirms the action.
export async function deleteNews(id: string): Promise<void> {
  await request<unknown>(`/news/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
