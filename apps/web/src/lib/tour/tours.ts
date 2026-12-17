import type { TourStepId } from '@/messages/tour';

/** The studio pages with a tour (ADR 0035). `editor` is the event editor over the Events page. */
export type TourPage =
  | 'events'
  | 'event'
  | 'editor'
  | 'stats'
  | 'recent'
  | 'designs'
  | 'designer'
  | 'sync'
  | 'print'
  | 'trash'
  | 'package';

export interface TourStep {
  id: TourStepId;
  /** The `data-tour` value of the element it points at; null: a card in the middle. */
  target: string | null;
  /** Marked "important" (choosing the event before uploading). */
  important?: boolean;
}

/**
 * A part of a page's tour, shown once by itself. `needs`: only there when this element is (a
 * photographer without events learns about the event card after making the first one).
 */
export interface TourPart {
  id: string;
  needs?: string;
  steps: readonly TourStep[];
}

const step = (id: TourStepId, target: string | null = id): TourStep => ({ id, target });
const important = (id: TourStepId, target: string | null = id): TourStep => ({
  id,
  target,
  important: true,
});

/**
 * Every tour in order. A step whose element isn't on the screen (hidden on phones, switched off,
 * nothing to show yet) is left out, so one list serves every screen size.
 */
export const TOURS: Record<TourPage, readonly TourPart[]> = {
  events: [
    {
      id: 'events.start',
      steps: [step('welcome', null), step('newEvent'), important('uploadFirst')],
    },
    {
      id: 'events.card',
      needs: 'cardOpen',
      steps: [
        step('cardOpen'),
        step('cardEdit'),
        step('cardPublish'),
        step('cardQr'),
        step('cardStats'),
        step('cardCopyLink'),
        step('cardDownload'),
        step('cardTrash'),
        step('cardMenu'),
      ],
    },
    {
      id: 'events.menu',
      steps: [
        step('overview'),
        step('filter'),
        step('navOpen'),
        step('navRecent'),
        step('navDesigns'),
        step('navSync'),
        step('navPrint'),
        step('navTrash'),
        step('packageChip'),
        step('account'),
        step('again'),
      ],
    },
  ],
  event: [
    {
      id: 'event.upload',
      steps: [
        important('eventUpload'),
        step('eventDrop', null),
        important('eventWait', null),
        step('eventBack'),
      ],
    },
    {
      id: 'event.files',
      needs: 'eventSelect',
      steps: [step('eventSelect'), step('eventFileMenu')],
    },
  ],
  editor: [
    {
      id: 'editor',
      steps: [
        step('editorName'),
        step('editorCover'),
        step('editorLink'),
        step('editorMode'),
        step('editorDownload'),
        step('editorPassword'),
        step('editorExpiry'),
        important('editorSettingsSave'),
        step('editorDesign'),
        step('editorDisplay'),
        step('editorSave'),
      ],
    },
  ],
  stats: [
    {
      id: 'stats',
      steps: [step('statsTiles'), step('statsChart'), step('statsJourney'), step('statsRange')],
    },
  ],
  recent: [
    { id: 'recent', steps: [step('recentIntro', null), step('recentSelectAll')] },
    {
      id: 'recent.status',
      needs: 'recentStatus',
      steps: [step('recentStatus'), step('recentEvent')],
    },
  ],
  designs: [
    { id: 'designs.create', steps: [step('designsCreate')] },
    {
      id: 'designs.card',
      needs: 'designsCard',
      steps: [step('designsCard'), step('designsMenu')],
    },
  ],
  designer: [
    {
      id: 'designer',
      steps: [
        step('designerPanels'),
        step('designerStage'),
        step('designerProperties'),
        step('designerPhotos'),
        step('designerUndo'),
        step('designerPreview'),
      ],
    },
  ],
  sync: [
    {
      id: 'sync.setup',
      needs: 'syncSource',
      steps: [
        step('syncSource'),
        important('syncDestination'),
        step('syncOptions'),
        step('syncStart'),
        step('syncWatermark'),
      ],
    },
    { id: 'sync.status', needs: 'syncStatus', steps: [step('syncStatus')] },
  ],
  print: [
    {
      id: 'print',
      needs: 'printEnable',
      steps: [
        step('printEnable'),
        step('printApproval'),
        step('printLimit'),
        step('printSizes'),
        step('printStation'),
        step('printOrders'),
      ],
    },
  ],
  trash: [{ id: 'trash', steps: [step('trashRestore'), important('trashEmpty')] }],
  package: [
    {
      id: 'package',
      needs: 'packageCurrent',
      steps: [
        step('packageCurrent'),
        step('packageDays'),
        step('packagePhotos'),
        step('packagePlans'),
      ],
    },
  ],
};

/** The element of a step: the first one with its `data-tour` that is on the page and not hidden. */
export function tourTarget(name: string): HTMLElement | null {
  const found = document.querySelectorAll<HTMLElement>(`[data-tour~="${name}"]`);
  return [...found].find((el) => el.getClientRects().length > 0) ?? null;
}

const isShown = (target: string | null) => target === null || tourTarget(target) !== null;

/** The parts of a page's tour that can be shown now, with only the steps that have an element. */
export function availableParts(page: TourPage): TourPart[] {
  return TOURS[page]
    .filter((part) => isShown(part.needs ?? null))
    .map((part) => ({ ...part, steps: part.steps.filter((s) => isShown(s.target)) }))
    .filter((part) => part.steps.length > 0);
}

/** The next step from `from` in `direction` whose element is still there; null: no more. */
export function nextShown(
  steps: readonly TourStep[],
  from: number,
  direction: 1 | -1,
): number | null {
  for (let i = from + direction; i >= 0 && i < steps.length; i += direction) {
    if (isShown((steps[i] as TourStep).target)) return i;
  }
  return null;
}

// --- what was seen, per browser ------------------------------------------------------------------

export const TOUR_SEEN_KEY = 'snap.tour.seen';
/** Without storage (private mode) a tour still shows only once until the page closes. */
const seenHere = new Set<string>();

export function seenParts(): Set<string> {
  const seen = new Set(seenHere);
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(TOUR_SEEN_KEY) ?? '[]');
    if (Array.isArray(stored)) for (const id of stored) seen.add(String(id));
  } catch {
    // Unreadable: only what this page remembers.
  }
  return seen;
}

export function markSeen(ids: readonly string[]): void {
  for (const id of ids) seenHere.add(id);
  try {
    window.localStorage.setItem(TOUR_SEEN_KEY, JSON.stringify([...seenParts()]));
  } catch {
    // Private mode: seenHere holds it.
  }
}

/** Tests start over. */
export function forgetSeen(): void {
  seenHere.clear();
  try {
    window.localStorage.removeItem(TOUR_SEEN_KEY);
  } catch {
    // Nothing stored.
  }
}

// --- where the card goes -------------------------------------------------------------------------

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface Placement {
  left: number;
  top: number;
  /** The card's side with the arrow, and how far along that side it is; null: no arrow. */
  arrow: { side: 'top' | 'bottom' | 'left' | 'right'; offset: number } | null;
}

/** Space kept to the screen's edges, between the card and the highlight, and for the arrow. */
const EDGE = 12;
const GAP = 14;
const ARROW_INSET = 22;

const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(value, Math.max(min, max)));

/**
 * Where the card goes: under the highlighted element, else above, right or left of it, whichever
 * fits first; over its lower part when the element fills the screen; the middle without one.
 */
export function placeCard(
  spot: Box | null,
  card: { width: number; height: number },
  screen: { width: number; height: number },
): Placement {
  const maxLeft = screen.width - card.width - EDGE;
  const maxTop = screen.height - card.height - EDGE;
  if (spot === null) {
    return {
      left: clamp((screen.width - card.width) / 2, EDGE, maxLeft),
      top: clamp((screen.height - card.height) / 2, EDGE, maxTop),
      arrow: null,
    };
  }
  const centerX = spot.left + spot.width / 2;
  const centerY = spot.top + spot.height / 2;
  const left = clamp(centerX - card.width / 2, EDGE, maxLeft);
  const top = clamp(centerY - card.height / 2, EDGE, maxTop);
  const alongX = clamp(centerX - left, ARROW_INSET, card.width - ARROW_INSET);
  const alongY = clamp(centerY - top, ARROW_INSET, card.height - ARROW_INSET);

  const below = spot.top + spot.height + GAP;
  if (below <= maxTop) return { left, top: below, arrow: { side: 'top', offset: alongX } };
  const above = spot.top - GAP - card.height;
  if (above >= EDGE) return { left, top: above, arrow: { side: 'bottom', offset: alongX } };
  const right = spot.left + spot.width + GAP;
  if (right <= maxLeft) return { left: right, top, arrow: { side: 'left', offset: alongY } };
  const before = spot.left - GAP - card.width;
  if (before >= EDGE) return { left: before, top, arrow: { side: 'right', offset: alongY } };
  return { left, top: Math.max(EDGE, maxTop), arrow: null };
}
