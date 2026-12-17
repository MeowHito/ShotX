'use client';

import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  availableParts,
  markSeen,
  nextShown,
  seenParts,
  type TourPage,
  type TourStep,
} from '@/lib/tour/tours';
import { useMe } from '@/lib/studio/queries';
import { TourOverlay } from './tour-overlay';

/** Wait for the page to settle before a tour starts by itself, then between later tries. */
const AUTO_START_MS = 600;
const AUTO_RETRY_MS = 800;

interface Run {
  page: TourPage;
  /** The parts it covers, remembered as seen when it ends (finished or skipped). */
  parts: string[];
  steps: TourStep[];
  index: number;
}

interface TourContextValue {
  /** The page whose tour the help button plays; null on a page without one. */
  page: TourPage | null;
  enter: (page: TourPage) => () => void;
  /** Plays a page's whole tour again. */
  start: (page: TourPage) => void;
  /** Plays the parts never seen on this browser. False: something is in the way, try later. */
  startUnseen: (page: TourPage) => boolean;
}

const TourContext = createContext<TourContextValue | null>(null);

/** Another dialog or menu is open (a tour of the event editor runs over the editor itself). */
function blocked(page: TourPage): boolean {
  const open = document.querySelectorAll('[role="dialog"][data-state="open"], [role="menu"]');
  return open.length > (page === 'editor' ? 1 : 0);
}

/**
 * The studio's guided tours (ADR 0035): each page says it is there (usePageTour), its tour plays
 * by itself on the first visit of this browser, and the help button plays it again. An admin
 * working in the account (ADR 0018) only gets it from the button.
 */
export function TourProvider({ children }: { children: ReactNode }) {
  const [pages, setPages] = useState<readonly TourPage[]>([]);
  const [run, setRun] = useState<Run | null>(null);
  const running = useRef(false);
  useEffect(() => {
    running.current = run !== null;
  }, [run]);

  const play = useCallback((page: TourPage, unseenOnly: boolean) => {
    const seen = unseenOnly ? seenParts() : new Set<string>();
    const parts = availableParts(page).filter((part) => !seen.has(part.id));
    const steps = parts.flatMap((part) => part.steps);
    if (steps.length > 0) setRun({ page, parts: parts.map((p) => p.id), steps, index: 0 });
  }, []);

  const start = useCallback((page: TourPage) => play(page, false), [play]);
  const startUnseen = useCallback(
    (page: TourPage) => {
      if (running.current || blocked(page)) return false;
      play(page, true);
      return true;
    },
    [play],
  );
  const enter = useCallback((page: TourPage) => {
    setPages((prev) => [...prev, page]);
    return () => {
      setPages((prev) => {
        const at = prev.lastIndexOf(page);
        return prev.filter((_, i) => i !== at);
      });
      // Left in the middle (browser back): it plays again next time.
      setRun((prev) => (prev?.page === page ? null : prev));
    };
  }, []);

  function end() {
    if (run !== null) markSeen(run.parts);
    setRun(null);
  }
  function go(direction: 1 | -1) {
    if (run === null) return;
    const index = nextShown(run.steps, run.index, direction);
    if (index !== null) setRun({ ...run, index });
    else if (direction === 1) end();
  }

  const page = pages.at(-1) ?? null;
  const value = useMemo(
    () => ({ page, enter, start, startUnseen }),
    [page, enter, start, startUnseen],
  );
  const current = run?.steps[run.index];
  return (
    <TourContext.Provider value={value}>
      {children}
      {run !== null && current !== undefined ? (
        <TourOverlay
          step={current}
          index={run.index}
          total={run.steps.length}
          onNext={() => go(1)}
          onBack={() => go(-1)}
          onSkip={end}
        />
      ) : null}
    </TourContext.Provider>
  );
}

/** The tours; null outside the studio shell (components rendered on their own). */
export function useTour(): TourContextValue | null {
  return useContext(TourContext);
}

/**
 * Says that this page shows, and plays what is new in its tour, once `ready` (its data is loaded
 * and there is something to explain).
 * `signal`: changes when more of the page appears (the first event, the first photo), so that
 * part is shown then.
 */
export function usePageTour(page: TourPage, ready: boolean, signal?: string | number | boolean) {
  const tour = useTour();
  const enter = tour?.enter;
  const startUnseen = tour?.startUnseen;
  const me = useMe();
  const auto = ready && me.data !== undefined && me.data.actingAdmin === null;

  useEffect(() => (ready ? enter?.(page) : undefined), [enter, page, ready]);

  useEffect(() => {
    if (!auto || startUnseen === undefined) return;
    let timer = window.setTimeout(function attempt() {
      if (!startUnseen(page)) timer = window.setTimeout(attempt, AUTO_RETRY_MS);
    }, AUTO_START_MS);
    return () => window.clearTimeout(timer);
  }, [auto, startUnseen, page, signal]);
}
