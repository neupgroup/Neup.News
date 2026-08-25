'use client';

import { useEffect, Suspense } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import NProgress from 'nprogress';

function NextNProgress() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    NProgress.done();
  }, [pathname, searchParams]);

  useEffect(() => {
    const handleClick = (event: MouseEvent) => {
      const target = event.target as Element;
      const anchor = target.closest('a');
      if (anchor) {
        const targetUrl = new URL(anchor.href);
        const currentUrl = new URL(window.location.href);
        
        if (targetUrl.origin === currentUrl.origin && targetUrl.pathname !== currentUrl.pathname) {
          NProgress.start();
        }
      }
    };

    document.addEventListener('click', handleClick);

    return () => {
      document.removeEventListener('click', handleClick);
      NProgress.done();
    };
  }, []);

  return null;
}

export function ProgressBar() {
  return (
    <Suspense>
      <NextNProgress />
    </Suspense>
  );
}
