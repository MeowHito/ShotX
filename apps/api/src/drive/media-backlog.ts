import { files } from '@shotx/db';
import { and, eq, isNull, sql } from 'drizzle-orm';
import type { Queryable } from '../db/db';

/**
 * The media-queue priority for a photographer's next job: how many of their files are still
 * `processing` (this one included), at least 1. Lower runs first and equal priorities run in
 * order, so a photographer's 1st photo runs next to another's 1st, not after their 2,000th: a
 * small upload is never stuck behind someone else's thousands (owner, 2026-12-16). Best effort:
 * when the count fails the job still goes out at priority 1.
 */
export async function mediaBacklogPriority(db: Queryable, ownerId: string): Promise<number> {
  try {
    const [row] = await db
      .select({ n: sql<number>`count(*)::int` })
      .from(files)
      .where(
        and(eq(files.ownerId, ownerId), eq(files.status, 'processing'), isNull(files.deletedAt)),
      );
    return Math.max(1, row?.n ?? 1);
  } catch {
    return 1;
  }
}
