'use server';

import { revalidatePath } from 'next/cache';
import { logError } from '@/lib/actions/log-error';
import { logMedia } from './media';
import { createArticle as createArticleRecord } from '@/lib/db';
import { extractImagesFromHtml } from '@/lib/news-content';
import { ensureAccount } from '@neup/shared/account/self';
import { normalizeNonbreakingSpaces } from '@/lib/news-content/normalize';

async function processAndLogImages(content: string, articleSlug: string, articleTitle: string) {
    const imagePromises = extractImagesFromHtml(content, articleTitle).map(image =>
        logMedia({
            url: image.url,
            alt: image.alt,
            articleSlug,
        })
    );

    await Promise.all(imagePromises);
}


export async function createArticle(data: {
    title: string;
    content: string;
    excerpt?: string;
    summary?: string;
    featuredImage?: string;
    language?: string;
    tags?: string[];
    publish: boolean,
}) {
    try {
        const account = await ensureAccount();
        if (!account) return { success: false, message: 'Sign in with a NeupID account to create articles.' };

        const title = normalizeNonbreakingSpaces(data.title);
        const content = normalizeNonbreakingSpaces(data.content);
        const excerpt = data.excerpt ? normalizeNonbreakingSpaces(data.excerpt) : data.excerpt;
        const summary = data.summary ? normalizeNonbreakingSpaces(data.summary) : data.summary;
        const { featuredImage, language, tags, publish } = data;

        if (!title) {
            return { success: false, message: 'Article must have a title.' };
        }
        
        if (!content || content.trim() === '<p></p>' || content.trim() === '') {
            return { success: false, message: 'Article content cannot be empty.' };
        }
        const articleSlug = await createArticleRecord({
            title,
            content,
            excerpt,
            summary,
            tags,
            accountId: account.id,
            featuredImage,
            language,
            publish,
        });
        
        // After creating the article, process the images within its content
        if (publish) {
            await processAndLogImages(content, articleSlug, title);
        }

        revalidatePath('/manage/news');
        revalidatePath('/');

        return { success: true, slug: articleSlug };

    } catch (error) {
        const e = error as Error;
        await logError({
            message: e.message,
            stack: e.stack,
            context: 'createArticle server action'
        });

        return { success: false, message: 'An unexpected error occurred while saving the article.' };
    }
}
