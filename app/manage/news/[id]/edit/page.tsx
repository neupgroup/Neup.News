import { redirect } from 'next/navigation';

// Keep former edit links compatible with the article canvas.
export default async function EditNewsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/canvas?post=${id}`);
}
