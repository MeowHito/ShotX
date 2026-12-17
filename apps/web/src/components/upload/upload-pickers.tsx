'use client';

import { useEffect, useRef } from 'react';
import { filesFromInput, type PickedFile } from '@/lib/upload/dropped-files';
import { UPLOAD_ACCEPT } from '@/lib/upload/precheck';
import { useUploads } from './upload-context';

/**
 * Hidden file inputs for "upload files" and "upload folder" (keeps relative paths), and
 * functions that open them. Picked files go to the event the picker was opened for, else to
 * `folderId`. Without either they go to `onNoEvent`, never to the drive root: photos outside an
 * event are on no share page and are never face-indexed (2026-12-17: one account had 3,574).
 */
export function useUploadPickers(
  folderId: string | null,
  onNoEvent: (files: PickedFile[]) => void,
) {
  const { addFiles } = useUploads();
  const filesInput = useRef<HTMLInputElement>(null);
  const folderInput = useRef<HTMLInputElement>(null);
  const openedFor = useRef<string | null>(null);

  // `webkitdirectory` isn't in React's typings; set it on the element.
  useEffect(() => {
    folderInput.current?.setAttribute('webkitdirectory', '');
  }, []);

  function onChange(input: HTMLInputElement | null) {
    if (input?.files && input.files.length > 0) {
      const files = filesFromInput(input.files);
      const target = openedFor.current ?? folderId;
      openedFor.current = null;
      if (target === null) onNoEvent(files);
      else addFiles(files, target);
      input.value = '';
    }
  }

  const inputs = (
    <>
      <input
        ref={filesInput}
        type="file"
        multiple
        accept={UPLOAD_ACCEPT}
        className="hidden"
        data-testid="upload-files-input"
        onChange={(e) => onChange(e.currentTarget)}
      />
      <input
        ref={folderInput}
        type="file"
        multiple
        className="hidden"
        data-testid="upload-folder-input"
        onChange={(e) => onChange(e.currentTarget)}
      />
    </>
  );

  return {
    inputs,
    pickFiles: (eventId: string | null = null) => {
      openedFor.current = eventId;
      filesInput.current?.click();
    },
    pickFolder: (eventId: string | null = null) => {
      openedFor.current = eventId;
      folderInput.current?.click();
    },
  };
}
