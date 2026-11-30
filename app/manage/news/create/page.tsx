import { redirect } from 'next/navigation';

// Keep the former create route pointing at the article canvas.
export default function CreateNewsPage() {
  redirect('/canvas');
}
