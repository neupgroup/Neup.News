import type { ReactNode } from 'react';

// Keep the homepage on the shared public layout without adding another shell.
export default function HomeLayout({ children }: { children: ReactNode }) {
  return children;
}
