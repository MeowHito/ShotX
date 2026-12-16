import { describe, expect, it } from 'vitest';
import { readableUrl } from './readable-url';

describe('readableUrl', () => {
  it('shows a Thai slug as Thai', () => {
    expect(readableUrl('https://snap.action.in.th/%E0%B8%87%E0%B8%B2%E0%B8%99-ab12')).toBe(
      'https://snap.action.in.th/งาน-ab12',
    );
  });
  it('keeps escaped reserved characters and malformed escapes', () => {
    expect(readableUrl('https://x.test/a%2Fb')).toBe('https://x.test/a%2Fb');
    expect(readableUrl('https://x.test/%E0%B8')).toBe('https://x.test/%E0%B8');
  });
});
