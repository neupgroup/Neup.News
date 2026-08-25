import type {Metadata} from 'next';
import { Outfit } from 'next/font/google';
import { Toaster } from "@/components/ui/toaster"
import { ThemeProvider } from '@/components/theme-provider';
import { ProgressBar } from '@/components/progress-bar';
import './globals.css';
import 'nprogress/nprogress.css';

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-sans',
});

export const metadata: Metadata = {
  title: 'Neup.News',
  description: 'AI-powered news summaries and recommendations from Nepal.',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${outfit.variable} font-sans antialiased`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ProgressBar />
          {children}
          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  );
}
