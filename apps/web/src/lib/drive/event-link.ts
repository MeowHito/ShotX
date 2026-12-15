'use client';

import { DESIGN_ROUTES, isDisplayDesign } from '@shotx/shared';
import { useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useApiClient } from '@/components/providers';
import { designKeys } from '@/lib/design/queries';
import { useCreateShare } from '@/lib/studio/queries';

/**
 * Creates an event's link with the default settings (owner, 2026-12-15: a new event gets its link
 * right away, no "create link" button): a gallery anyone with the link can see, downloads at the
 * social size, no password or expiry, on the owner's default share page design (else the plain
 * page), the same defaults the old create form started on. Its settings are changed afterwards
 * in the event editor.
 */
export function useCreateEventLink() {
  const api = useApiClient();
  const queryClient = useQueryClient();
  const { mutateAsync } = useCreateShare();
  return useCallback(
    async (folderId: string) => {
      const designs = await queryClient.ensureQueryData({
        queryKey: designKeys.list,
        queryFn: ({ signal }) => api.call(DESIGN_ROUTES.list, { signal }),
      });
      const fallback = designs.items.find((d) => d.isDefault && !isDisplayDesign(d.doc)) ?? null;
      return mutateAsync({
        target: { type: 'folder', folderId },
        mode: 'gallery',
        allowDownload: true,
        downloadSize: 'web',
        requireLogin: false,
        password: null,
        expiresAt: null,
        designId: fallback?.id ?? null,
      });
    },
    [api, queryClient, mutateAsync],
  );
}
