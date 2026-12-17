'use client';

import type { DriveFolder } from '@shotx/shared';
import { cn } from '@shotx/ui';
import { CalendarDaysIcon, ImageIcon, MonitorIcon, QrCodeIcon } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import QRCode from 'qrcode';
import { useEffect, useRef, useState } from 'react';
import { displayUrlOf } from '@/components/shares/link-display-picker';
import { useFolderSummary } from '@/lib/drive/queries';
import { useShareStats } from '@/lib/studio/queries';

/** Days of the visitors chart. */
export const OVERVIEW_DAYS = 7;
const DAY_MS = 86_400_000;
/** The visitors series colour (the overview's visitors tile). */
const VISITORS = 'bg-(--series-visitors)';

/** Today in Asia/Bangkok (the stats calendar), `YYYY-MM-DD`. */
function bangkokToday(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Bangkok' }).format(now);
}

/** The last `count` Bangkok days ending today, ascending. */
export function lastDays(count: number, now = new Date()): string[] {
  const today = Date.parse(`${bangkokToday(now)}T00:00:00Z`);
  return Array.from({ length: count }, (_, i) =>
    new Date(today - (count - 1 - i) * DAY_MS).toISOString().slice(0, 10),
  );
}

/**
 * The event card's QR (owner 2026-12-03, replacing ADR 0024's side inspector; laid out for the
 * wide card 2026-12-04): a QR of the link with save and the latest-photos screen (ADR 0033), the
 * links beside the QR when the column has room and under it otherwise. 110 px high at most.
 */
export function EventQr({ folder, onQr }: { folder: DriveFolder; onQr: (() => void) | null }) {
  const t = useTranslations('eventOverview');
  const link = folder.event?.link ?? null;
  if (link === null || link.status === 'revoked') {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-dashed border-border p-2 text-xs text-muted-foreground dark:border-white/10">
        <QrCodeIcon className="size-5 shrink-0 opacity-60" aria-hidden />
        <p className="line-clamp-3">{t('noLink')}</p>
      </div>
    );
  }
  const linkClass =
    'flex max-w-full items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700 hover:underline disabled:opacity-50 dark:text-cyan-300 dark:hover:text-cyan-200';
  return (
    <div className="@container">
      <div className="flex flex-col gap-1.5 @min-[190px]:flex-row @min-[190px]:items-center @min-[190px]:gap-2.5">
        <QrPreview url={link.url} />
        <div className="min-w-0 space-y-1">
          <p className="hidden truncate text-xs font-semibold @min-[190px]:block">
            {t('scanTitle')}
          </p>
          <button
            type="button"
            className={linkClass}
            onClick={() => onQr?.()}
            disabled={onQr === null}
            title={t('saveQr')}
          >
            <QrCodeIcon className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{t('saveQr')}</span>
          </button>
          {/* ADR 0033: the event screen (newest photos + this QR) for a monitor at the event. */}
          <a
            href={displayUrlOf(link.url)}
            target="_blank"
            rel="noreferrer"
            className={linkClass}
            title={t('openDisplay')}
          >
            <MonitorIcon className="size-3.5 shrink-0" aria-hidden />
            <span className="truncate">{t('openDisplay')}</span>
          </a>
        </div>
      </div>
    </div>
  );
}

/**
 * The event's visitors of the last week and its totals (GET /shares/:id/stats), across the card
 * under the cover. 130 px high, with or without a link (EVENT_WIDE_CARD_PX counts it).
 */
export function EventStats({
  folder,
  compact = false,
}: {
  folder: DriveFolder;
  compact?: boolean;
}) {
  const t = useTranslations('eventOverview');
  const link = folder.event?.link ?? null;
  return (
    <div
      className={cn('overflow-hidden', compact ? 'h-24' : 'h-[130px]')}
      aria-label={t('label', { name: folder.name })}
      role="group"
    >
      {link !== null && link.status !== 'revoked' ? (
        <VisitorsChart shareId={link.shareId} compact={compact} />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border px-3 text-center text-xs text-muted-foreground dark:border-white/10">
          <CalendarDaysIcon className="size-5 opacity-60" aria-hidden />
          <p>{t('noStats')}</p>
        </div>
      )}
    </div>
  );
}

/**
 * The event's photos (owner 2026-12-05), and its videos when it has any: every file of the folder
 * and its subfolders (GET /drive/folders/:id/summary), refreshed every minute during an event.
 * One 16 px line, under the date.
 */
export function EventPhotoCount({ folderId }: { folderId: string }) {
  const t = useTranslations('eventOverview');
  const summary = useFolderSummary(folderId, { live: true });
  const data = summary.data;
  return (
    <span className="flex h-4 min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
      <ImageIcon className="size-3.5 shrink-0" aria-hidden />
      <span className="truncate">
        {data === undefined ? (
          t('photosLoading')
        ) : (
          <>
            <span className="font-semibold text-foreground">
              {t('photos', { count: data.imageCount })}
            </span>
            {data.videoCount > 0 ? ` · ${t('videos', { count: data.videoCount })}` : null}
          </>
        )}
      </span>
    </span>
  );
}

/** A small QR of the link, black on white (phones read it from the screen). */
function QrPreview({ url }: { url: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current === null) return;
    QRCode.toCanvas(canvas.current, url, {
      errorCorrectionLevel: 'M',
      margin: 1,
      width: 128,
    }).catch(() => undefined);
  }, [url]);
  return (
    <canvas
      ref={canvas}
      width={128}
      height={128}
      className="!size-16 shrink-0 rounded-md bg-white"
      aria-hidden
    />
  );
}

/** `compact`: the list row's 96 px version (shorter bars, no day letters, slimmer totals). */
function VisitorsChart({ shareId, compact }: { shareId: string; compact: boolean }) {
  const t = useTranslations('eventOverview');
  const format = useFormatter();
  const [days] = useState(() => lastDays(OVERVIEW_DAYS));
  const stats = useShareStats(shareId, { from: days[0], to: days.at(-1) }, { live: true });
  const [hover, setHover] = useState<number | null>(null);
  const byDate = new Map((stats.data?.days ?? []).map((d) => [d.date, d]));
  const values = days.map((d) => byDate.get(d)?.visitors ?? 0);
  const max = Math.max(1, ...values);
  const totals = stats.data?.totals;
  const day = (d: string) => format.dateTime(new Date(`${d}T12:00:00Z`), { weekday: 'narrow' });
  const hovered = hover === null ? undefined : days[hover];

  return (
    <div className={compact ? 'space-y-2' : 'space-y-2.5'}>
      <div className="space-y-1">
        <div className="flex h-4 items-baseline justify-between gap-2 text-[11px]">
          <p className="flex min-w-0 items-center gap-1 font-semibold text-muted-foreground">
            <CalendarDaysIcon className="size-3 shrink-0" aria-hidden />
            <span className="truncate">{t('visitorsWeek')}</span>
          </p>
          <p className="shrink-0 tabular-nums">
            {hovered === undefined
              ? t('visitorsTotal', { count: totals?.visitors ?? 0 })
              : `${format.dateTime(new Date(`${hovered}T12:00:00Z`), { day: 'numeric', month: 'short' })} · ${format.number(values[hover ?? 0] ?? 0)}`}
          </p>
        </div>
        <div
          className={cn('flex items-end gap-1', compact ? 'h-7' : 'h-10')}
          aria-hidden
          onMouseLeave={() => setHover(null)}
        >
          {values.map((v, i) => (
            <div
              key={days[i]}
              className="flex h-full flex-1 flex-col justify-end"
              onMouseEnter={() => setHover(i)}
              onTouchStart={() => setHover(i)}
            >
              <div
                className={cn(
                  'w-full rounded-t-[3px] transition-opacity',
                  VISITORS,
                  v === 0 && 'opacity-25',
                  hover !== null && hover !== i && 'opacity-35',
                )}
                style={{ height: v === 0 ? 2 : `${(v / max) * 100}%` }}
              />
            </div>
          ))}
        </div>
        {compact ? null : (
          <div
            className="flex h-3.5 gap-1 text-center text-[10px] leading-3.5 text-muted-foreground"
            aria-hidden
          >
            {days.map((d) => (
              <span key={d} className="flex-1 truncate">
                {day(d)}
              </span>
            ))}
          </div>
        )}
      </div>
      <dl className="grid grid-cols-3 gap-1.5 text-center">
        {(['visitors', 'downloads', 'scans'] as const).map((key) => (
          <div
            key={key}
            className={cn(
              'min-w-0 rounded-md bg-muted/70 px-1 dark:bg-background/60',
              compact ? 'py-0.5' : 'py-1',
            )}
          >
            <dt className="truncate text-[10px] leading-3.5 text-muted-foreground">
              {t(`totals.${key}`)}
            </dt>
            <dd
              className={cn(
                'font-display text-sm font-bold tabular-nums',
                compact ? 'leading-4' : 'leading-5',
              )}
            >
              {format.number(totals?.[key] ?? 0)}
            </dd>
          </div>
        ))}
      </dl>
      {/* A table takes no 1 px width: the box around it hides it without widening the page. */}
      <div className="sr-only">
        <table>
          <caption>{t('visitorsWeek')}</caption>
          <tbody>
            {days.map((d, i) => (
              <tr key={d}>
                <th scope="row">
                  {format.dateTime(new Date(`${d}T12:00:00Z`), { dateStyle: 'medium' })}
                </th>
                <td>{values[i]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
