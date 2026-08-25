'use server';

import { revalidatePath } from 'next/cache';
import { logError } from '@/lib/actions/log-error';
import { logMedia } from './media';
import { createPost } from '@/lib/db';
import { extractImagesFromHtml } from '@/lib/news-content';

async function processAndLogImages(htmlContent: string, articleId: string, articleTitle: string) {
    const imagePromises = extractImagesFromHtml(htmlContent, articleTitle).map(image =>
        logMedia({
            url: image.url,
            alt: image.alt,
            articleId,
        })
    );

    await Promise.all(imagePromises);
}


export async function createArticle(data: {
    title: string;
    htmlContent: string; 
    coverImage?: string; 
    imageHint?: string;
    author?: string;
    vendor?: string;
    tags?: string[],
    category?: string,
    publish: boolean,
}) {
    try {
        const { title, htmlContent, coverImage, imageHint, author, vendor, tags, category, publish } = data;

        if (!title) {
            return { success: false, message: 'Article must have a title.' };
        }
        
        if (!htmlContent || htmlContent.trim() === '<p></p>' || htmlContent.trim() === '') {
            return { success: false, message: 'Article content cannot be empty.' };
        }
        const articleId = await createPost({
            title,
            post: htmlContent,
            tags,
            category,
            draftedBy: author,
            ownedBy: vendor,
            coverImage,
            imageHint,
            publish,
        });
        
        // After creating the article, process the images within its content
        if (publish) {
            await processAndLogImages(htmlContent, articleId, title);
        }

        revalidatePath('/manage/news');
        revalidatePath('/');

        return { success: true, articleId };

    } catch (error) {
        const e = error as Error;
        console.error('Failed to create article:', e);
        
        await logError({
            message: e.message,
            stack: e.stack,
            context: 'createArticle server action'
        });

        return { success: false, message: 'An unexpected error occurred while saving the article.' };
    }
}
