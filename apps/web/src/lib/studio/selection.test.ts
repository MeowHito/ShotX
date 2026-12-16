import { describe, expect, it } from 'vitest';
import { clickSelect } from './selection';

const ids = ['a', 'b', 'c', 'd', 'e', 'f'];

describe('clickSelect', () => {
  it('toggles one item on a plain or ⌘/Ctrl click', () => {
    expect([...clickSelect(ids, new Set(), null, 'c', false).selected]).toEqual(['c']);
    expect([...clickSelect(ids, new Set(['a', 'c']), 'a', 'c', false).selected]).toEqual(['a']);
  });
  it('adds the range from the anchor with Shift, keeping what was selected', () => {
    const r = clickSelect(ids, new Set(['a', 'b']), 'b', 'e', true);
    expect([...r.selected].sort()).toEqual(['a', 'b', 'c', 'd', 'e']);
    expect(r.anchor).toBe('e');
    // Backwards works too.
    expect([...clickSelect(ids, new Set(['f']), 'f', 'd', true).selected].sort()).toEqual([
      'd',
      'e',
      'f',
    ]);
  });
  it('adds just the item when there is no anchor or it left the list', () => {
    expect([...clickSelect(ids, new Set(), null, 'd', true).selected]).toEqual(['d']);
    expect([...clickSelect(ids, new Set(), 'gone', 'd', true).selected]).toEqual(['d']);
  });
});
