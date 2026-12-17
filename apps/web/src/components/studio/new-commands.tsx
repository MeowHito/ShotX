'use client';

import { useTranslations } from 'next-intl';
import { useEffect, useRef, useState } from 'react';
import { NameDialog } from '@/components/drive/name-dialog';
import { UploadEventDialog } from '@/components/upload/upload-event-dialog';
import { useUploadPickers } from '@/components/upload/upload-pickers';
import { useCreateEventLink } from '@/lib/drive/event-link';
import { useCreateFolder, useDriveUsage } from '@/lib/drive/queries';
import type { PickedFile } from '@/lib/upload/dropped-files';
import { useStudio } from './studio-context';

/**
 * The studio's new-folder and upload commands, into the folder the page shows: a new folder (an
 * event, made with its link), upload files, upload folder. Registers them for the page's buttons
 * (studio.run) and the global shortcuts (⌥C / Alt+C, ⇧U / Shift+U); uploads do nothing while the
 * API blocks them (quota or subscription). On a page without an event (the Events page, recent, …)
 * uploads ask for the event first (owner 2026-12-17). No button of its own: the top bar's "+ New" menu was
 * removed (owner 2026-12-17), the Events page and a folder's header carry the buttons.
 */
export function NewCommands() {
  const t = useTranslations();
  const studio = useStudio();
  const folderId = studio.currentFolderId;
  const usage = useDriveUsage();
  const uploadsBlocked = (usage.data?.uploadsBlockedBy ?? null) !== null;
  // The event to choose first: before a picker opens, or for files already picked.
  const [choosing, setChoosing] = useState<'files' | 'folder' | PickedFile[] | null>(null);
  const pickers = useUploadPickers(folderId, setChoosing);
  const createFolder = useCreateFolder();
  const createEventLink = useCreateEventLink();
  const [creating, setCreating] = useState(false);

  // The latest pickers and state for the registered commands.
  const latest = useRef({ pickers, uploadsBlocked, folderId });
  useEffect(() => {
    latest.current = { pickers, uploadsBlocked, folderId };
  });
  const { register } = studio;
  useEffect(
    () =>
      register({
        newFolder: () => setCreating(true),
        uploadFiles: () => {
          const now = latest.current;
          if (now.uploadsBlocked) return;
          if (now.folderId === null) setChoosing('files');
          else now.pickers.pickFiles(now.folderId);
        },
        uploadFolder: () => {
          const now = latest.current;
          if (now.uploadsBlocked) return;
          if (now.folderId === null) setChoosing('folder');
          else now.pickers.pickFolder(now.folderId);
        },
      }),
    [register],
  );

  return (
    <>
      {pickers.inputs}
      <UploadEventDialog
        open={choosing !== null}
        onOpenChange={(open) => !open && setChoosing(null)}
        files={Array.isArray(choosing) ? choosing : undefined}
        onChoose={(eventId) =>
          choosing === 'folder' ? pickers.pickFolder(eventId) : pickers.pickFiles(eventId)
        }
      />
      <NameDialog
        open={creating}
        onOpenChange={setCreating}
        title={t('createFolder.title')}
        label={t('createFolder.nameLabel')}
        placeholder={t('createFolder.placeholder')}
        submitLabel={t('createFolder.submit')}
        onSubmit={async (name) => {
          const folder = await createFolder.mutateAsync({ parentId: folderId, name });
          // The event's link comes with it (owner 2026-12-15). If that fails (say the package
          // has run out) the event still stands, and its editor makes the link when opened.
          await createEventLink(folder.id).catch(() => undefined);
        }}
      />
    </>
  );
}
