'use server';

import { revalidatePath } from 'next/cache';
import { deleteErrorById, markErrorResolved as resolveError } from '@/lib/db';

export async function markAsResolved(id: string) {
    if (!id) return;
    await resolveError(id);
    revalidatePath('/manage/root/site/errors');
    revalidatePath(`/manage/root/site/errors/${id}`);
}

export async function deleteError(id: string) {
    if (!id) return;
    await deleteErrorById(id);
    revalidatePath('/manage/root/site/errors');
}
