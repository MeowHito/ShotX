import { describe, expect, it } from 'vitest';
import { niceMax } from './share-details';

describe('niceMax', () => {
  it('rounds up to a top line with a whole middle line', () => {
    expect([0, 1, 2, 3, 5, 7, 9, 10, 11, 23, 149, 213, 437, 999, 1931].map(niceMax)).toEqual([
      2, 2, 2, 4, 6, 8, 10, 10, 20, 30, 200, 250, 500, 1000, 2000,
    ]);
  });
});
