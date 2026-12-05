'use client';

import {
  type CreateShareBody,
  DRIVE_ROUTES,
  type ListSharesQuery,
  ME_ROUTES,
  SHARE_ROUTES,
  type ShareStatsQuery,
  type UpdateShareBody,
} from '@shotx/shared';
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApiClient } from '@/components/providers';
import { driveKeys } from '@/lib/drive/queries';

export const studioKeys = {
  me: ['me'] as const,
  shares: ['shares'] as const,
  shareList: (filter: Pick<ListSharesQuery, 'fileId' | 'folderId'>) =>
    ['shares', 'list', filter] as const,
  share: (id: string) => ['shares', 'one', id] as const,
  stats: (id: string, range: ShareStatsQuery) => ['shares', 'stats', id, range] as const,
};

/**
 * GET /me through the BFF (provisions a LINE/Google user on first use). Also answers for a
 * restricted session, whose `passwordChangeRequired` sends the studio to the password change.
 */
export function useMe() {
  const api = useApiClient();
  return useQuery({
    queryKey: studioKeys.me,
    queryFn: ({ signal }) => api.call(ME_ROUTES.get, { signal }),
    staleTime: 5 * 60_000,
  });
}

/**
 * The caller's shares, newest first, optionally of one file or folder. `null` disables the query
 * (a menu that isn't about a single item).
 */
export function useShares(filterOrNull: Pick<ListSharesQuery, 'fileId' | 'folderId'> | null = {}) {
  const api = useApiClient();
  const filter = filterOrNull ?? {};
  const query = useInfiniteQuery({
    queryKey: studioKeys.shareList(filter),
    enabled: filterOrNull !== null,
    queryFn: ({ pageParam, signal }) =>
      api.call(SHARE_ROUTES.list, {
        query: { ...filter, ...(pageParam === null ? {} : { cursor: pageParam }) },
        signal,
      }),
    initialPageParam: null as string | null,
    getNextPageParam: (last) => last.nextCursor,
  });
  return { ...query, items: query.data?.pages.flatMap((p) => p.items) ?? [] };
}

export function useShare(id: string) {
  const api = useApiClient();
  return useQuery({
    queryKey: studioKeys.share(id),
    queryFn: ({ signal }) => api.call(SHARE_ROUTES.get, { params: { id }, signal }),
  });
}

/**
 * A share's stats days. `live`: refetched every STATS_LIVE_REFRESH_MS while the tab is visible,
 * for figures that stay on screen during an event (the event cards); the rollup they read runs
 * every few minutes (SCHEDULE_STATS_ROLLUP_HOURLY_CRON in production).
 */
export function useShareStats(id: string, range: ShareStatsQuery, { live = false } = {}) {
  const api = useApiClient();
  return useQuery({
    queryKey: studioKeys.stats(id, range),
    queryFn: ({ signal }) => api.call(SHARE_ROUTES.stats, { params: { id }, query: range, signal }),
    refetchInterval: live ? STATS_LIVE_REFRESH_MS : false,
  });
}

/** How often live stats are refetched. */
export const STATS_LIVE_REFRESH_MS = 60_000;

/** Shares changed: their lists, and the drive (each event shows its link's status, ADR 0016). */
function useInvalidateShares() {
  const queryClient = useQueryClient();
  return () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: studioKeys.shares }),
      queryClient.invalidateQueries({ queryKey: driveKeys.all }),
    ]);
}

export function useCreateShare() {
  const api = useApiClient();
  const invalidate = useInvalidateShares();
  return useMutation({
    mutationFn: (body: CreateShareBody) => api.call(SHARE_ROUTES.create, { body }),
    onSuccess: invalidate,
  });
}

export function useUpdateShare() {
  const api = useApiClient();
  const invalidate = useInvalidateShares();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: UpdateShareBody }) =>
      api.call(SHARE_ROUTES.update, { params: { id }, body }),
    onSuccess: invalidate,
  });
}

export function useRevokeShare() {
  const api = useApiClient();
  const invalidate = useInvalidateShares();
  return useMutation({
    mutationFn: (id: string) => api.call(SHARE_ROUTES.revoke, { params: { id } }),
    onSuccess: invalidate,
  });
}

/** The owner's own download: a signed URL for the original. */
export function useOwnerDownload() {
  const api = useApiClient();
  return useMutation({
    mutationFn: (fileId: string) =>
      api.call(DRIVE_ROUTES.downloadFile, { params: { id: fileId }, query: { size: 'original' } }),
  });
}
