'use server';

import { revalidatePath } from 'next/cache';
import { logError } from '@/lib/actions/log-error';
import { logMedia } from './media';
import { updatePost } from '@/lib/db';
import { extractImagesFromHtml } from '@/lib/news-content';
import { getCurrentAccount } from '@/lib/auth/current-account';

async function processAndLogImages(htmlContent: string, articleId: string, articleTitle: string) {
    const imagePromises = extractImagesFromHtml(htmlContent, articleTitle)
        .filter(image => !image.url.startsWith('data:'))
        .map(image =>
            logMedia({
                url: image.url,
                alt: image.alt,
                articleId,
            })
        );

    await Promise.all(imagePromises);
}


export async function updateArticle(data: { 
    articleId: string, 
    title: string,
    htmlContent: string, 
    coverImage?: string, 
    imageHint?: string,
    author?: string,
    vendor?: string,
    tags?: string[],
    category?: string,
    publish: boolean,
    publishedOn?: Date,
}) {
    try {
        const account = await getCurrentAccount();
        if (!account) return { success: false, message: 'Sign in with a NeupID account to update articles.' };

        const { articleId, title, htmlContent, coverImage, imageHint, tags, category, publish, publishedOn } = data;

        if (!title) {
            return { success: false, message: 'Article must have a title.' };
        }

        if (!htmlContent || htmlContent.trim() === '<p></p>' || htmlContent.trim() === '') {
            return { success: false, message: 'Article content cannot be empty.' };
        }
        const updatedArticleId = await updatePost(articleId, {
            title,
            post: htmlContent,
            coverImage,
            imageHint,
            tags,
            category,
            publish,
            publishedOn: publish ? publishedOn || new Date() : null,
        });

        if (!updatedArticleId) {
            return { success: false, message: 'Article not found.' };
        }

        if (publish) {
            await processAndLogImages(htmlContent, articleId, title);
        }

        revalidatePath('/manage/news');
        revalidatePath(`/manage/news/${articleId}`);
        revalidatePath(`/manage/news/${articleId}/edit`);
        revalidatePath('/');

        return { success: true, articleId };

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
