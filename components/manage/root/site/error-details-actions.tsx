'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useToast } from '@neup/core/hooks/useToast';
import { deleteError, markAsResolved } from '@/lib/actions/manage/root/site/errors';

export function ErrorDetailsActions({ id, resolved }: { id: string; resolved: boolean }) {
  const router = useRouter();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);
  const [isResolving, setIsResolving] = useState(false);

  const handleDelete = async () => {
    setIsDeleting(true);

    try {
      await deleteError(id);
      toast({ name: 'site-error-actions', state: 'success', title: 'Error deleted successfully.' });
      router.push('/manage/root/site/errors');
      router.refresh();
    } catch (error) {
      toast({ name: 'site-error-actions', state: 'error', title: 'Failed to delete error.' });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleMarkAsResolved = async () => {
    setIsResolving(true);

    try {
      await markAsResolved(id);
      toast({ name: 'site-error-actions', state: 'success', title: 'Error marked as resolved.' });
      router.refresh();
    } catch (error) {
      toast({ name: 'site-error-actions', state: 'error', title: 'Failed to mark as resolved.' });
    } finally {
      setIsResolving(false);
    }
  };

  return (
    <div className="flex space-x-4 mt-4">
      <Button onClick={handleMarkAsResolved} variant="outline" disabled={resolved || isResolving}>
        {resolved ? 'Resolved' : isResolving ? 'Saving...' : 'Mark as Resolved'}
      </Button>
      <Button onClick={handleDelete} variant="destructive" disabled={isDeleting}>
        {isDeleting ? 'Deleting...' : 'Delete'}
      </Button>
    </div>
  );
}
