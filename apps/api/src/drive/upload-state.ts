import { files } from '@shotx/db';
import { type SQL, sql } from 'drizzle-orm';
import type { ApiConfig } from '../config';

/**
 * ADR 0036: an `uploading` row whose upload stopped (page closed, connection lost). Photos: started
 * more than UPLOAD_STALLED_AFTER_SECONDS ago; videos: the upload session is over. The nightly
 * reconciliation deletes the row after the session.
 */
export function unfinishedUpload(config: Pick<ApiConfig, 'upload'>, now: Date): SQL<boolean> {
  const at = now.toISOString();
  const stalled = new Date(now.getTime() - config.upload.stalledAfterSeconds * 1000).toISOString();
  return sql<boolean>`(${files.status} = 'uploading' and (
    coalesce(${files.uploadExpiresAt} < ${at}::timestamptz, false)
    or (${files.mime} like 'image/%' and ${files.createdAt} < ${stalled}::timestamptz)))`;
}

/** The camera's name of a file: `IMG_1 #3.jpg` (ADR 0034) and `IMG_1 (2).jpg` are `IMG_1.jpg`. */
export function cameraName(name: string): string {
  return name.replace(/ (?:#\d+|\(\d+\))(?=(?:\.[^.]*)?$)/, '').toLowerCase();
}
