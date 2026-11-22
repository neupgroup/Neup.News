import { redirect } from 'next/navigation';

// Redirect the root route to the home page.
export default function Home() {
  redirect('/home');
}
