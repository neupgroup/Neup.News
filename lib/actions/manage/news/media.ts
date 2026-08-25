'use server';

import { logError } from '@/lib/actions/log-error';
import { logMedia as createMediaLog } from '@/lib/db';

type MediaData = {
    url: string;
    alt: string;
    articleId: string;
}

export async function logMedia(data: MediaData) {
    try {
        const { url, alt, articleId } = data;

        if (!url || !articleId) {
            console.warn('Skipping media log due to missing URL or articleId');
            return;
        }

        await createMediaLog(data);

    } catch (error) {
        const e = error as Error;
        console.error('Failed to log media:', e);
        
        await logError({
            message: e.message,
            stack: e.stack,
            context: 'logMedia server action'
        });
    }
}
