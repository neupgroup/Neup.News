'use server';

import { logError } from '@/lib/actions/log-error';
import { revalidatePath } from 'next/cache';
import { createSource as createSourceRecord } from '@/lib/db';
import { getCurrentAccount } from '@/lib/auth/current-account';

export async function createSource(data: { name: string, url: string }) {
    try {
        if (!await getCurrentAccount()) return { success: false, message: 'Sign in with a NeupID account to manage sources.' };

        const { name, url } = data;

        if (!name || !url) {
            return { success: false, message: 'Source name and URL cannot be empty.' };
        }

        // Optional: Add more validation for the URL format if needed
        try {
            new URL(url);
        } catch (_) {
            return { success: false, message: 'Invalid URL format.' };
        }

        const sourceId = await createSourceRecord({ name, url });

        revalidatePath('/manage/root/sources');

        return { success: true, sourceId };

    } catch (error) {
        const e = error as Error;
        await logError({
            message: e.message,
            stack: e.stack,
            context: 'createSource server action'
        });

        return { success: false, message: 'An unexpected error occurred while saving the source.' };
    }
}
