'use client';

import type { DriveFolder } from '@shotx/shared';
import { cn } from '@shotx/ui';
import { CalendarDaysIcon, MonitorIcon, QrCodeIcon } from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import QRCode from 'qrcode';
import { useEffect, useRef, useState } from 'react';
import { displayUrlOf } from '@/components/shares/link-display-picker';
import { useShareStats } from '@/lib/studio/queries';

/** Days of the visitors chart. */
export const OVERVIEW_DAYS = 7;
/**
 * Height the overview adds under an event card's buttons (8 px margin + a fixed 216 px box), so
 * the virtualized grid can size its rows. Every card's box is the same height, with or without a
 * link.
 */
export const EVENT_OVERVIEW_PX = 224;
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
 * The overview under each event card (owner 2026-12-03, replacing ADR 0024's side inspector):
 * a QR of the link with save and the latest-photos screen (ADR 0033), and the visitors of the
 * last week with the event's totals (GET /shares/:id/stats).
 */
export function EventOverview({
  folder,
  onQr,
}: {
  folder: DriveFolder;
  onQr: (() => void) | null;
}) {
  const t = useTranslations('eventOverview');
  const link = folder.event?.link ?? null;
  const live = link !== null && link.status !== 'revoked';
  return (
    <div
      className="mt-2 h-[216px] overflow-hidden border-t border-border pt-2.5 dark:border-white/5"
      aria-label={t('label', { name: folder.name })}
      role="group"
    >
      {live ? (
        <div className="space-y-2.5">
          <div className="flex h-16 items-center gap-2.5">
            <QrPreview url={link.url} />
            <div className="min-w-0 space-y-1">
              <p className="truncate text-xs font-semibold">{t('scanTitle')}</p>
              <button
                type="button"
                className="flex max-w-full items-center gap-1 text-xs font-medium text-primary hover:underline disabled:opacity-50 dark:text-cyan-300"
                onClick={() => onQr?.()}
                disabled={onQr === null}
              >
                <QrCodeIcon className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{t('saveQr')}</span>
              </button>
              {/* ADR 0033: the event screen (newest photos + this QR) for a monitor at the event. */}
              <a
                href={displayUrlOf(link.url)}
                target="_blank"
                rel="noreferrer"
                className="flex max-w-full items-center gap-1 text-xs font-medium text-primary hover:underline dark:text-cyan-300"
              >
                <MonitorIcon className="size-3.5 shrink-0" aria-hidden />
                <span className="truncate">{t('openDisplay')}</span>
              </a>
            </div>
          </div>
          <VisitorsChart shareId={link.shareId} />
        </div>
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border px-3 text-center text-xs text-muted-foreground dark:border-white/10">
          <QrCodeIcon className="size-6 opacity-60" aria-hidden />
          <p>{t('noLink')}</p>
        </div>
      )}
    </div>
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

function VisitorsChart({ shareId }: { shareId: string }) {
  const t = useTranslations('eventOverview');
  const format = useFormatter();
  const [days] = useState(() => lastDays(OVERVIEW_DAYS));
  const stats = useShareStats(shareId, { from: days[0], to: days.at(-1) });
  const [hover, setHover] = useState<number | null>(null);
  const byDate = new Map((stats.data?.days ?? []).map((d) => [d.date, d]));
  const values = days.map((d) => byDate.get(d)?.visitors ?? 0);
  const max = Math.max(1, ...values);
  const totals = stats.data?.totals;
  const day = (d: string) => format.dateTime(new Date(`${d}T12:00:00Z`), { weekday: 'narrow' });
  const hovered = hover === null ? undefined : days[hover];

  return (
    <div className="space-y-2.5">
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
        <div className="flex h-10 items-end gap-1" aria-hidden onMouseLeave={() => setHover(null)}>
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
      </div>
      <dl className="grid grid-cols-3 gap-1.5 text-center">
        {(['visitors', 'downloads', 'scans'] as const).map((key) => (
          <div key={key} className="min-w-0 rounded-md bg-muted/70 px-1 py-1 dark:bg-background/60">
            <dt className="truncate text-[10px] leading-3.5 text-muted-foreground">
              {t(`totals.${key}`)}
            </dt>
            <dd className="font-display text-sm leading-5 font-bold tabular-nums">
              {format.number(totals?.[key] ?? 0)}
            </dd>
          </div>
        ))}
      </dl>
      <table className="sr-only">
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
  );
}
