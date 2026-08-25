'use server';

import { createErrorLog } from '@/lib/db';

export async function logError(error: { message: string; stack?: string; context?: string }) {
    try {
        await createErrorLog(error);
    } catch (e) {
        console.error('Failed to log error:', e);
    }
}
