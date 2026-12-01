'use server';

import { logError } from '@/lib/actions/log-error';
import { logMedia as createMediaLog } from '@/lib/db';
import { ensureAccount } from '@neup/shared/account/self';

type MediaData = {
    url: string;
    alt: string;
    articleSlug: string;
}

export async function logMedia(data: MediaData) {
    try {
        if (!await ensureAccount()) return;

        const { url, alt, articleSlug } = data;

        if (!url || !articleSlug) {
            console.warn('Skipping media log due to missing URL or article slug');
            return;
        }

        await createMediaLog(data);

    } catch (error) {
        const e = error as Error;
        await logError({
            message: e.message,
            stack: e.stack,
            context: 'logMedia server action'
        });
    }
}
