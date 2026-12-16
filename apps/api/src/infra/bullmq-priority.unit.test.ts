import { describe, expect, it } from 'vitest';
import { MAX_JOB_PRIORITY, mediaJobPriority } from './bullmq-queue';

describe('media job priority (design images first)', () => {
  it('leaves design.asset unprioritized so it runs before event photos', () => {
    expect(
      mediaJobPriority('media', { kind: 'design.asset', assetId: 'a', photographerId: 'p' }),
    ).toEqual({});
    expect(mediaJobPriority('media', { kind: 'original.completed', fileId: 'f' })).toEqual({
      priority: 1,
    });
    expect(mediaJobPriority('faces', { type: 'index.file', fileId: 'f' })).toEqual({});
    expect(mediaJobPriority('zip', { kind: 'zip', jobId: 'z' })).toEqual({});
  });

  it("uses the requested priority (the photographer's backlog), clamped to BullMQ's range", () => {
    const photo = { kind: 'original.completed', fileId: 'f' };
    expect(mediaJobPriority('media', photo, 62)).toEqual({ priority: 62 });
    expect(mediaJobPriority('media', photo, 0)).toEqual({ priority: 1 });
    expect(mediaJobPriority('media', photo, 2.7)).toEqual({ priority: 2 });
    expect(mediaJobPriority('media', photo, Number.NaN)).toEqual({ priority: 1 });
    expect(mediaJobPriority('media', photo, 10_000_000)).toEqual({ priority: MAX_JOB_PRIORITY });
    expect(
      mediaJobPriority('media', { kind: 'design.asset', assetId: 'a', photographerId: 'p' }, 5),
    ).toEqual({});
    expect(mediaJobPriority('faces', { type: 'index.file', fileId: 'f' }, 5)).toEqual({});
  });
});
