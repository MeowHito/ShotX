'use client';

import {
  type DriveFile,
  ErrorCode,
  folderRefFromId,
  type UploadInitNameConflictMode,
} from '@shotx/shared';
import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import { useApiClient } from '@/components/providers';
import { isApiError } from '@/lib/api/errors';
import { driveKeys } from '@/lib/drive/queries';
import { packageKeys } from '@/lib/packages/queries';
import type { ClientUploadConfig } from '@/lib/server/config';
import type { PickedFile } from '@/lib/upload/dropped-files';
import { precheckFile } from '@/lib/upload/precheck';
import {
  createDriveUploader,
  type DriveUploader,
  type DriveUploaderOptions,
  type DriveUppyFile,
} from '@/lib/upload/uploader';

export type UploadStatus = 'queued' | 'uploading' | 'complete' | 'error' | 'rejected';

export interface UploadEntry {
  id: string;
  name: string;
  status: UploadStatus;
  percent: number;
  error?: unknown;
}

/** What happened to one picked file in addFiles, in the order given. */
export type AddFileResult =
  | { status: 'queued'; id: string }
  /** Refused by the client-side checks (type, size, path); shown in the panel. */
  | { status: 'rejected'; error: Error }
  /** Uppy already has the same file in the queue. */
  | { status: 'duplicate' };

export interface AddFilesOptions {
  /** Folder sync `skipSame` (ADR 0034): NAME_TAKEN only for a photo the folder already has. */
  onNameConflict?: UploadInitNameConflictMode;
}

/** How a queued upload ended: stored, or failed with the error behind it. */
export type UploadOutcome = { ok: true; file: DriveFile } | { ok: false; error: unknown };

interface UploadContextValue {
  entries: UploadEntry[];
  addFiles: (
    files: PickedFile[],
    folderId: string | null,
    options?: AddFilesOptions,
  ) => AddFileResult[];
  /** Calls `listener` whenever an upload ends; returns the unsubscribe function. */
  watch: (listener: (id: string, outcome: UploadOutcome) => void) => () => void;
  /** Drops a file from the queue and the panel (aborts it if it is still uploading). */
  remove: (id: string) => void;
  cancel: (id: string) => void;
  retry: (id: string) => void;
  /** Sends every failed file again. */
  retryAll: () => void;
  clearFinished: () => void;
}

const UploadContext = createContext<UploadContextValue | null>(null);

/** How many of the files picked in this browser got where. */
export function countEntries(entries: readonly UploadEntry[]) {
  const n = (...statuses: UploadStatus[]) =>
    entries.filter((e) => statuses.includes(e.status)).length;
  return {
    done: n('complete'),
    pending: n('queued', 'uploading'),
    failed: n('error', 'rejected'),
    retryable: n('error'),
  };
}

export function useUploads(): UploadContextValue {
  const value = useContext(UploadContext);
  if (value === null) throw new Error('useUploads outside <UploadProvider>');
  return value;
}

function statusOf(file: DriveUppyFile, failed: boolean): UploadStatus {
  if (file.progress.uploadComplete) return 'complete';
  if (failed || file.error) return 'error';
  if (file.progress.uploadStarted) return 'uploading';
  return 'queued';
}

export function UploadProvider({
  children,
  config,
  uploaderOptions,
}: {
  children: ReactNode;
  config: ClientUploadConfig;
  /** Overrides for tests (e.g. a fake S3 part upload). */
  uploaderOptions?: Partial<DriveUploaderOptions>;
}) {
  const api = useApiClient();
  const queryClient = useQueryClient();
  const [rejected, setRejected] = useState<UploadEntry[]>([]);
  // The stored file of each completed upload by Uppy id (key = file id), for watch().
  const [uploadedFiles] = useState(() => new Map<string, DriveFile>());

  const [uploader] = useState<DriveUploader>(() =>
    createDriveUploader({
      api,
      partBytes: config.partBytes,
      partConcurrency: config.partConcurrency,
      onUploaded: (file: DriveFile, uppyFileId: string) => {
        uploadedFiles.set(uppyFileId, file);
        void queryClient.invalidateQueries({
          queryKey: driveKeys.children(folderRefFromId(file.folderId)),
        });
        void queryClient.invalidateQueries({ queryKey: driveKeys.usage });
        void queryClient.invalidateQueries({ queryKey: packageKeys.mine });
      },
      onFoldersCreated: (folders) => {
        for (const folder of folders) {
          void queryClient.invalidateQueries({
            queryKey: driveKeys.children(folderRefFromId(folder.parentId)),
          });
        }
      },
      ...uploaderOptions,
    }),
  );
  // Not destroyed on unmount: StrictMode remounts with the same state, and the provider lives for
  // the whole studio session (uploads continue while the user browses folders).

  const { uppy } = uploader;

  // ADR 0026: an upload refused by the package (expired, or the photo limit used up) means the
  // usage meter, the package chip and the "uploads blocked" notice are out of date.
  useEffect(() => {
    const onError = (file: DriveUppyFile | undefined) => {
      if (file === undefined) return;
      const error = uploader.errorFor(file.id);
      if (
        isApiError(error, ErrorCode.PLAN_EXPIRED) ||
        isApiError(error, ErrorCode.PHOTO_LIMIT_REACHED)
      ) {
        void queryClient.invalidateQueries({ queryKey: driveKeys.usage });
        void queryClient.invalidateQueries({ queryKey: packageKeys.mine });
      }
    };
    uppy.on('upload-error', onError);
    return () => {
      uppy.off('upload-error', onError);
    };
  }, [uppy, uploader, queryClient]);
  const subscribe = useCallback(
    (onChange: () => void) => {
      uppy.on('state-update', onChange);
      return () => uppy.off('state-update', onChange);
    },
    [uppy],
  );
  const uppyState = useSyncExternalStore(
    subscribe,
    () => uppy.getState(),
    () => uppy.getState(),
  );

  const entries = useMemo<UploadEntry[]>(() => {
    const live = Object.values(uppyState.files).map((file) => {
      const failed = Boolean(file.error);
      return {
        id: file.id,
        name: file.name ?? '',
        status: statusOf(file, failed),
        percent: file.progress.percentage ?? 0,
        error: failed ? uploader.errorFor(file.id) : undefined,
      };
    });
    return [...rejected, ...live];
  }, [uppyState, rejected, uploader]);

  // Closing the page stops the uploads (owner 2026-12-17: ten photos never arrived): ask first.
  const busy = entries.some((e) => e.status === 'queued' || e.status === 'uploading');
  useEffect(() => {
    if (!busy) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [busy]);

  const addFiles = useCallback(
    (files: PickedFile[], folderId: string | null, options?: AddFilesOptions) => {
      const rejectedNow: UploadEntry[] = [];
      const results: AddFileResult[] = [];
      for (const { file, relativePath, clientUploadId, sourceSha256 } of files) {
        const check = precheckFile(file, config.maxBytes, relativePath);
        if (!check.ok) {
          rejectedNow.push({
            id: `rejected-${crypto.randomUUID()}`,
            name: relativePath ? `${relativePath}/${file.name}` : file.name,
            status: 'rejected',
            percent: 0,
            error: check.error,
          });
          results.push({ status: 'rejected', error: check.error });
          continue;
        }
        try {
          const id = uppy.addFile({
            name: file.name,
            type: check.mime,
            data: file,
            meta: {
              folderId,
              drivePath: relativePath,
              mime: check.mime,
              ...(options?.onNameConflict ? { onNameConflict: options.onNameConflict } : {}),
              ...(clientUploadId ? { clientUploadId } : {}),
              ...(sourceSha256 ? { sourceSha256 } : {}),
            },
          });
          results.push({ status: 'queued', id });
        } catch {
          // Uppy refuses exact duplicates already in the queue.
          results.push({ status: 'duplicate' });
        }
      }
      if (rejectedNow.length > 0) setRejected((prev) => [...prev, ...rejectedNow]);
      return results;
    },
    [uppy, config.maxBytes],
  );

  const watch = useCallback(
    (listener: (id: string, outcome: UploadOutcome) => void) => {
      const onSuccess = (file: DriveUppyFile | undefined) => {
        const stored = file === undefined ? undefined : uploadedFiles.get(file.id);
        if (file !== undefined && stored !== undefined) {
          listener(file.id, { ok: true, file: stored });
        }
      };
      const onError = (file: DriveUppyFile | undefined) => {
        if (file !== undefined) listener(file.id, { ok: false, error: uploader.errorFor(file.id) });
      };
      uppy.on('upload-success', onSuccess);
      uppy.on('upload-error', onError);
      return () => {
        uppy.off('upload-success', onSuccess);
        uppy.off('upload-error', onError);
      };
    },
    [uppy, uploader, uploadedFiles],
  );

  const value = useMemo<UploadContextValue>(
    () => ({
      entries,
      addFiles,
      watch,
      remove: (id) => {
        uploadedFiles.delete(id);
        if (uppy.getFile(id) !== undefined) uppy.removeFile(id);
      },
      cancel: (id) => {
        if (id.startsWith('rejected-')) setRejected((prev) => prev.filter((e) => e.id !== id));
        else uppy.removeFile(id);
      },
      retry: (id) => void uppy.retryUpload(id),
      retryAll: () => void uppy.retryAll(),
      clearFinished: () => {
        setRejected([]);
        for (const file of uppy.getFiles()) {
          if (file.progress.uploadComplete) {
            uploadedFiles.delete(file.id);
            uppy.removeFile(file.id);
          }
        }
      },
    }),
    [entries, addFiles, watch, uppy, uploadedFiles],
  );

  return <UploadContext.Provider value={value}>{children}</UploadContext.Provider>;
}
