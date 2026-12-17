'use client';

import { useTranslations } from 'next-intl';
import { MoveDialog } from '@/components/drive/move-dialog';
import type { PickedFile } from '@/lib/upload/dropped-files';
import { useUploads } from './upload-context';

/**
 * Asks which event an upload goes to, where the page has none (owner 2026-12-17): photos outside
 * an event show on no share page and can't be found by face. With `files` (dropped, or already
 * picked) they upload into the chosen event; without, `onChoose` opens the file picker, inside the
 * confirming click because browsers only open it on a user's action.
 */
export function UploadEventDialog({
  open,
  onOpenChange,
  files,
  onChoose,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  files?: PickedFile[];
  onChoose?: (eventId: string) => void;
}) {
  const t = useTranslations('upload');
  const { addFiles } = useUploads();
  return (
    <MoveDialog
      open={open}
      onOpenChange={onOpenChange}
      items={[]}
      flat
      title={
        files === undefined ? t('chooseEventTitle') : t('chooseEventFiles', { count: files.length })
      }
      description={t('chooseEventWhy')}
      confirmLabel={files === undefined ? t('chooseEventPick') : t('chooseEventConfirm')}
      onMove={(eventId) => {
        if (eventId === null) return Promise.resolve();
        if (files === undefined) onChoose?.(eventId);
        else addFiles(files, eventId);
        return Promise.resolve();
      }}
    />
  );
}
