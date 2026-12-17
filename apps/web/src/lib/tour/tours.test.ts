import { describe, expect, it } from 'vitest';
import { placeCard, TOURS } from './tours';
import { tourTh } from '@/messages/tour';

const CARD = { width: 360, height: 200 };
const DESKTOP = { width: 1280, height: 800 };
const PHONE = { width: 390, height: 800 };

describe('tours (ADR 0035)', () => {
  it('uses every step text exactly once, and part ids are unique', () => {
    const parts = Object.values(TOURS).flat();
    const ids = parts.flatMap((p) => p.steps.map((s) => s.id));
    expect([...ids].sort()).toEqual(Object.keys(tourTh.steps).sort());
    expect(new Set(parts.map((p) => p.id)).size).toBe(parts.length);
  });

  it('marks choosing the event before uploading as important, on the first visit', () => {
    const first = TOURS.events[0];
    expect(first?.needs).toBeUndefined();
    expect(first?.steps).toContainEqual({
      id: 'uploadFirst',
      target: 'uploadFirst',
      important: true,
    });
    expect(tourTh.steps.uploadFirst.title).toBe('อัปโหลดรูป ต้องเลือกอีเวนต์ก่อน');
    expect(TOURS.sync[0]?.steps).toContainEqual({
      id: 'syncDestination',
      target: 'syncDestination',
      important: true,
    });
  });
});

describe('placeCard', () => {
  it('goes below the element, with the arrow at its middle', () => {
    const place = placeCard({ left: 600, top: 100, width: 80, height: 40 }, CARD, DESKTOP);
    expect(place).toEqual({ left: 460, top: 154, arrow: { side: 'top', offset: 180 } });
  });

  it('goes above an element at the bottom, inside the screen', () => {
    const place = placeCard({ left: 1200, top: 740, width: 60, height: 40 }, CARD, DESKTOP);
    expect(place.top + CARD.height).toBeLessThan(740);
    expect(place.left + CARD.width).toBeLessThanOrEqual(DESKTOP.width);
    expect(place.arrow?.side).toBe('bottom');
  });

  it('goes beside a tall element (the designer panels)', () => {
    const tall = { top: 60, width: 300, height: 730 };
    expect(placeCard({ left: 4, ...tall }, CARD, DESKTOP).arrow?.side).toBe('left');
    expect(placeCard({ left: 976, ...tall }, CARD, DESKTOP).arrow?.side).toBe('right');
  });

  it('covers the lower part of an element that fills a phone', () => {
    const place = placeCard({ left: 4, top: 84, width: 382, height: 712 }, CARD, PHONE);
    expect(place.arrow).toBeNull();
    expect(place.top + CARD.height).toBeLessThanOrEqual(PHONE.height);
  });

  it('is in the middle without an element', () => {
    expect(placeCard(null, CARD, DESKTOP)).toEqual({ left: 460, top: 300, arrow: null });
  });
});
