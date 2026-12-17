'use client';

import { Button, cn, Dialog, DialogBareContent, DialogDescription, DialogTitle } from '@shotx/ui';
import { useTranslations } from 'next-intl';
import { type KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { type Box, type Placement, placeCard, type TourStep, tourTarget } from '@/lib/tour/tours';

/** Room around the highlighted element. */
const PADDING = 6;
/** Height of the studio's sticky top bar with some air: elements scroll to below it. */
const TOP_BAR = 84;
/** A second tap right after a step changed is the same tap: it doesn't skip the new step. */
const DOUBLE_TAP_MS = 300;

/** The element's scrolling box: the nearest ancestor a person could scroll, else the page. */
function scrollerOf(el: HTMLElement): HTMLElement | null {
  for (let box = el.parentElement; box !== null && box !== document.body; box = box.parentElement) {
    const { overflowY } = getComputedStyle(box);
    if ((overflowY === 'auto' || overflowY === 'scroll') && box.scrollHeight > box.clientHeight) {
      return box;
    }
  }
  return null;
}

/**
 * Brings the element to the upper part of the screen, so the card fits under it. Not
 * scrollIntoView: that also scrolls boxes nobody can scroll back (the event editor's frame).
 */
function reveal(el: HTMLElement) {
  // On the screen whatever the scroll: the top bar, the aside, the editor's save bar.
  if (el.closest('[data-tour-fixed]') !== null) return;
  const rect = el.getBoundingClientRect();
  const room = window.innerHeight;
  if (rect.top >= TOP_BAR && rect.bottom <= room * 0.6) return;
  const wanted =
    rect.height > room * 0.4 ? TOP_BAR : Math.max(TOP_BAR, (room * 0.9 - rect.height) / 2);
  (scrollerOf(el) ?? window).scrollBy({ top: rect.top - wanted, behavior: 'instant' });
}

/** The highlighted box: the element and some room, cut at the screen's edges. */
function spotOf(el: HTMLElement | null): Box | null {
  if (el === null) return null;
  const rect = el.getBoundingClientRect();
  const left = Math.max(4, rect.left - PADDING);
  const top = Math.max(4, rect.top - PADDING);
  const right = Math.min(window.innerWidth - 4, rect.right + PADDING);
  const bottom = Math.min(window.innerHeight - 4, rect.bottom + PADDING);
  return right <= left || bottom <= top
    ? null
    : { left, top, width: right - left, height: bottom - top };
}

// The card is white in both themes: on the dimmed page it has to stand out (owner's example).
const ARROW = 'absolute size-3.5 rotate-45 bg-white';
const ARROW_SIDE = {
  top: '-top-1.5 -ml-[7px]',
  bottom: '-bottom-1.5 -ml-[7px]',
  left: '-left-1.5 -mt-[7px]',
  right: '-right-1.5 -mt-[7px]',
} as const;

/**
 * One step of a tour: the page is dimmed except the element it is about, with a card beside it.
 * The next button, or a tap anywhere outside the card, goes on; "skip" or Escape ends the tour;
 * the arrow keys go back and forth. The real button isn't pressed while it is being explained.
 *
 * It is a modal dialog over everything (also over the event editor, itself a dialog), so the
 * page behind can't be used or scrolled by accident and keyboards and screen readers stay in it.
 */
export function TourOverlay({
  step,
  index,
  total,
  onNext,
  onBack,
  onSkip,
}: {
  step: TourStep;
  index: number;
  total: number;
  onNext: () => void;
  onBack: () => void;
  onSkip: () => void;
}) {
  const t = useTranslations('tour');
  const card = useRef<HTMLDivElement>(null);
  const nextButton = useRef<HTMLButtonElement>(null);
  const changedAt = useRef(0);
  const [layout, setLayout] = useState<{ spot: Box | null; place: Placement } | null>(null);
  const last = index === total - 1;

  useLayoutEffect(() => {
    changedAt.current = performance.now();
    const el = step.target === null ? null : tourTarget(step.target);
    if (el === null) return;
    // Shows the buttons that otherwise appear only on hover (item-card, item-menu).
    el.setAttribute('data-tour-on', '');
    reveal(el);
    return () => el.removeAttribute('data-tour-on');
  }, [step]);

  // Follows the element: pictures load, the page reflows, the phone turns.
  useEffect(() => {
    let frame = 0;
    let shown = '';
    function follow() {
      const box = card.current;
      if (box !== null) {
        const spot = spotOf(step.target === null ? null : tourTarget(step.target));
        const place = placeCard(
          spot,
          { width: box.offsetWidth, height: box.offsetHeight },
          { width: window.innerWidth, height: window.innerHeight },
        );
        const key = JSON.stringify([spot, place]);
        if (key !== shown) {
          shown = key;
          setLayout({ spot, place });
        }
      }
      frame = requestAnimationFrame(follow);
    }
    follow();
    return () => cancelAnimationFrame(frame);
  }, [step]);

  function onKeyDown(event: KeyboardEvent) {
    // The studio's own shortcuts stay quiet.
    event.stopPropagation();
    if (event.key === 'ArrowRight') onNext();
    else if (event.key === 'ArrowLeft') onBack();
  }

  const spot = layout?.spot ?? null;
  const arrow = layout?.place.arrow ?? null;
  return (
    <Dialog open onOpenChange={(open) => !open && onSkip()}>
      <DialogBareContent
        className="fixed inset-0 z-[100] cursor-pointer overflow-hidden outline-none"
        data-testid="tour"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          nextButton.current?.focus({ preventScroll: true });
        }}
        onKeyDown={onKeyDown}
        onClick={() => {
          if (performance.now() - changedAt.current > DOUBLE_TAP_MS) onNext();
        }}
      >
        {spot === null ? (
          <div className="absolute inset-0 bg-black/70" aria-hidden />
        ) : (
          <div
            aria-hidden
            data-testid="tour-spot"
            className={cn(
              'pointer-events-none absolute rounded-xl shadow-[0_0_0_200vmax_rgb(0_0_0/0.7)] ring-[3px] motion-safe:transition-[left,top,width,height] motion-safe:duration-200',
              step.important === true ? 'ring-amber-400' : 'ring-white',
            )}
            style={spot}
          />
        )}
        <div
          ref={card}
          className={cn(
            'absolute w-[min(22.5rem,calc(100vw-1.5rem))] cursor-default rounded-2xl bg-white p-4 text-slate-900 shadow-float sm:p-5',
            layout === null && 'invisible',
          )}
          style={
            layout === null
              ? { left: 0, top: 0 }
              : { left: layout.place.left, top: layout.place.top }
          }
          onClick={(event) => event.stopPropagation()}
        >
          {arrow !== null ? (
            <span
              aria-hidden
              className={cn(ARROW, ARROW_SIDE[arrow.side])}
              style={
                arrow.side === 'top' || arrow.side === 'bottom'
                  ? { left: arrow.offset }
                  : { top: arrow.offset }
              }
            />
          ) : null}
          <div className="flex items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-semibold tabular-nums">
              <span
                className="text-slate-500"
                aria-label={t('progress', { step: index + 1, total })}
              >
                <span className="text-indigo-600">{index + 1}</span>/{total}
              </span>
              {step.important === true ? (
                <span className="rounded-full bg-amber-400 px-2 py-0.5 text-xs text-amber-950">
                  {t('important')}
                </span>
              ) : null}
            </p>
            {last ? null : (
              <button
                type="button"
                onClick={onSkip}
                className="-my-2 -mr-2 h-11 rounded-lg px-3 text-sm text-slate-500 outline-none hover:text-slate-900 focus-visible:ring-2 focus-visible:ring-indigo-500"
              >
                {t('skip')}
              </button>
            )}
          </div>
          <div aria-live="polite" className="mt-2 space-y-1.5">
            <DialogTitle className="text-base leading-snug text-slate-900">
              {t(`steps.${step.id}.title`)}
            </DialogTitle>
            <DialogDescription className="text-[15px] leading-relaxed text-slate-600">
              {t(`steps.${step.id}.body`)}
            </DialogDescription>
          </div>
          <div className="mt-4 flex gap-2">
            {index > 0 ? (
              <Button
                type="button"
                variant="outline"
                className="h-11 border-slate-300 bg-white text-slate-700 hover:border-slate-400 hover:bg-slate-100"
                onClick={onBack}
              >
                {t('back')}
              </Button>
            ) : null}
            <Button
              ref={nextButton}
              type="button"
              className="h-11 flex-1 bg-indigo-600 text-white ring-offset-white hover:bg-indigo-700"
              onClick={onNext}
            >
              {last ? t('done') : t('next')}
            </Button>
          </div>
        </div>
      </DialogBareContent>
    </Dialog>
  );
}
