'use server';

import { revalidatePath } from 'next/cache';
import { logError } from '@/lib/actions/log-error';
import { logMedia } from './media';
import { updateArticle as updateArticleRecord } from '@/lib/db';
import { extractImagesFromHtml } from '@/lib/news-content';
import { ensureAccount } from '@neup/shared/account/self';
import { normalizeNonbreakingSpaces } from '@/lib/news-content/normalize';

async function processAndLogImages(content: string, articleSlug: string, articleTitle: string) {
    const imagePromises = extractImagesFromHtml(content, articleTitle)
        .filter(image => !image.url.startsWith('data:'))
        .map(image =>
            logMedia({
                url: image.url,
                alt: image.alt,
                articleSlug,
            })
        );

    await Promise.all(imagePromises);
}


export async function updateArticle(data: { 
    articleSlug: string, 
    title: string,
    content: string,
    excerpt?: string;
    summary?: string;
    featuredImage?: string;
    tags?: string[],
    accountId?: string;
    publish: boolean,
    publishedOn?: Date,
}) {
    try {
        const account = await ensureAccount();
        if (!account) return { success: false, message: 'Sign in with a NeupID account to update articles.' };

        const articleSlug = data.articleSlug;
        const title = normalizeNonbreakingSpaces(data.title);
        const content = normalizeNonbreakingSpaces(data.content);
        const excerpt = data.excerpt ? normalizeNonbreakingSpaces(data.excerpt) : data.excerpt;
        const summary = data.summary ? normalizeNonbreakingSpaces(data.summary) : data.summary;
        const { featuredImage, tags, publish, publishedOn } = data;

        if (!title) {
            return { success: false, message: 'Article must have a title.' };
        }

        if (!content || content.trim() === '<p></p>' || content.trim() === '') {
            return { success: false, message: 'Article content cannot be empty.' };
        }
        const updatedSlug = await updateArticleRecord(articleSlug, {
            title,
            content,
            excerpt,
            summary,
            featuredImage,
            accountId: account.id,
            tags,
            publish,
            publishedOn: publish ? publishedOn || new Date() : null,
        });

        if (!updatedSlug) {
            return { success: false, message: 'Article not found.' };
        }

        if (publish) {
            await processAndLogImages(content, updatedSlug, title);
        }

        revalidatePath('/manage/news');
        revalidatePath(`/manage/news/${updatedSlug}`);
        revalidatePath(`/manage/news/${updatedSlug}/edit`);
        revalidatePath('/');

        return { success: true, slug: updatedSlug };

    } catch (error) {
        const e = error as Error;
        await logError({
            message: e.message,
            stack: e.stack,
            context: 'updateArticle server action'
        });

        return { success: false, message: 'An unexpected error occurred while saving the article.' };
    }
}
