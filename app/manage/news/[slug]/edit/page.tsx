import { redirect } from 'next/navigation';

// Keep former edit links compatible with the article canvas.
export default async function EditNewsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/canvas?article=${slug}`);
}
