'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Send, Save } from 'lucide-react';
import { RichTextEditor } from '@neup/components/elements/richTextEditor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@neup/core/hooks/useToast';
import type { Post } from '@/types';
import { updateArticle } from '@/lib/actions/manage/news/update';
import { createArticle } from '@/lib/actions/manage/news/create';
import { logError } from '@/lib/actions/log-error';

// Render a focused article canvas without management navigation or cover art controls.
export function ArticleCanvas({ article }: { article?: Post }) {
  const router = useRouter();
  const { toast } = useToast();
  const [title, setTitle] = useState(article?.title ?? '');
  const [content, setContent] = useState(article?.post ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Keep the article body synchronized with the editor surface.
  const handleUpdate = (newContent: string) => {
    setContent(newContent);
  };

  // Save the current canvas as a draft or publish it.
  const handleSave = async (publish: boolean) => {
    setIsSubmitting(true);

    try {
      const articleInput = {
        title,
        htmlContent: content,
        author: article?.draftedBy || 'Kishor Kumar',
        vendor: article?.ownedBy || 'Neup.News',
        tags: article?.tags ?? ['General', 'Breaking'],
        category: article?.category || 'General',
        publish,
        publishedOn: publish ? (article?.publishedOn || new Date()) : undefined,
      };
      const result = article
        ? await updateArticle({ ...articleInput, articleId: article.id })
        : await createArticle(articleInput);

      if (!result.success || !result.articleId) {
        throw new Error(result.message || 'Unable to save this article.');
      }

      toast({
        name: article ? 'news-edit' : 'news-create',
        state: 'success',
        title: `Article ${publish ? 'Published' : article ? 'Updated' : 'Saved'}!`,
        description: 'Your changes have been saved successfully.',
      });
      router.push(`/canvas?post=${result.articleId}`);
      router.refresh();
    } catch (error) {
      const caughtError = error instanceof Error ? error : new Error(String(error));
      await logError({
        message: caughtError.message,
        stack: caughtError.stack,
        context: 'article canvas save',
      });
      toast({
        name: article ? 'news-edit' : 'news-create',
        state: 'error',
        title: article ? 'Error Updating Article' : 'Error Saving Article',
        description: caughtError.message || 'Please try again.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="mx-auto min-h-[calc(100vh-4rem)] w-full max-w-5xl px-5 py-6 md:px-10 md:py-10">
      <header className="mb-10 flex items-center justify-between gap-4 border-b border-border/60 pb-5">
        <div className="flex min-w-0 items-center gap-4">
          <Button asChild variant="ghost" size="icon" aria-label="Back to articles">
            <Link href="/manage/news"><ArrowLeft className="h-5 w-5" /></Link>
          </Button>
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">Article canvas</p>
            <p className="truncate text-sm text-muted-foreground">
              {article ? (article.publishedOn ? 'Published article' : 'Draft article') : 'New article'}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <Button
            variant="outline"
            onClick={() => handleSave(false)}
            disabled={isSubmitting || !title.trim() || !content.trim()}
          >
            <Save className="mr-2 h-4 w-4" />
            {isSubmitting ? 'Saving…' : 'Save draft'}
          </Button>
          <Button
            onClick={() => handleSave(true)}
            disabled={isSubmitting || !title.trim() || !content.trim()}
          >
            <Send className="mr-2 h-4 w-4" />
            {isSubmitting ? 'Publishing…' : article?.publishedOn ? 'Update' : 'Publish'}
          </Button>
        </div>
      </header>

      <section className="mx-auto max-w-3xl">
        <Input
          aria-label="Article title"
          placeholder="Untitled article"
          className="mb-8 h-auto border-0 bg-transparent px-0 py-2 text-4xl font-bold tracking-tight shadow-none placeholder:text-muted-foreground/50 focus-visible:ring-0 md:text-5xl"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
        <RichTextEditor
          onChange={handleUpdate}
          value={content}
          height="60vh"
          placeholder="Start writing…"
        />
      </section>
    </main>
  );
}
