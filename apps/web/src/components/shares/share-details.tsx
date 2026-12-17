'use client';

import { DRIVE_STATS_DAYS, type ShareStatsValues } from '@shotx/shared';
import { Alert, Button, cn, Skeleton } from '@shotx/ui';
import {
  ArrowLeftIcon,
  DownloadIcon,
  FileArchiveIcon,
  RotateCwIcon,
  ScanFaceIcon,
  SendIcon,
  UsersIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';
import { type ReactNode, useId, useState } from 'react';
import { lastDays } from '@/components/drive/event-overview';
import { folderHref } from '@/components/drive/paths';
import { usePageTour } from '@/components/tour/tour-context';
import { useErrorMessage } from '@/lib/errors/use-error-message';
import { useFormatBytes } from '@/lib/i18n/use-format';
import { useShare, useShareStats } from '@/lib/studio/queries';

/** The measures the daily chart can show, one at a time (never two axes). */
type ChartMetric = 'visitors' | 'scans' | 'downloads';

/**
 * One colour per measure: the first three slots of the dataviz reference palette, already
 * validated together on both surfaces for the Events overview (blue, orange, aqua). Scans take
 * the aqua the overview gives uploaded photos; the two never share a screen.
 */
const SERIES: Record<ChartMetric, { stroke: string; fill: string; soft: string }> = {
  visitors: {
    stroke: 'var(--series-visitors)',
    fill: 'bg-(--series-visitors)',
    soft: 'bg-(--series-visitors)/15 text-(--series-visitors) dark:text-[#7fb2f0]',
  },
  scans: {
    stroke: 'var(--series-photos)',
    fill: 'bg-(--series-photos)',
    soft: 'bg-(--series-photos)/15 text-(--series-photos) dark:text-[#5fd3a6]',
  },
  downloads: {
    stroke: 'var(--series-downloads)',
    fill: 'bg-(--series-downloads)',
    soft: 'bg-(--series-downloads)/15 text-(--series-downloads) dark:text-[#f0a07d]',
  },
};

const DEFAULT_DAYS = 30;

const EMPTY: ShareStatsValues = {
  visitors: 0,
  scanners: 0,
  scans: 0,
  downloads: 0,
  uniqueDownloaders: 0,
  zips: 0,
  bytesOut: 0,
};

/** Noon UTC of a Bangkok calendar day, so formatting never slips to a neighbouring day. */
function dateOf(day: string): Date {
  return new Date(`${day}T12:00:00Z`);
}

/**
 * The chart's top line: the smallest round number (1, 2, 2.5, 3, 4, 5, 6 or 8 × 10ⁿ) at or above
 * `value` whose half, the middle line, is a whole number.
 */
export function niceMax(value: number): number {
  if (value <= 2) return 2;
  const power = 10 ** Math.floor(Math.log10(value));
  for (const m of [1, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
    const top = m * power;
    if (top >= value && top % 2 === 0) return top;
  }
  return 10 * power;
}

/**
 * The stats of one event's link (owner 2026-12-17, replacing the link's settings page, which live
 * in the event editor): what the people who opened it did, from the rollup of share_daily_stats.
 * The period's totals, a daily chart of visitors, face scans or downloads, how many visitors went
 * on to scan and download, and every day's numbers.
 */
export function ShareDetails({ shareId }: { shareId: string }) {
  const t = useTranslations('shareStats');
  const describe = useErrorMessage();
  const share = useShare(shareId);
  const [count, setCount] = useState<number>(DEFAULT_DAYS);
  const [days] = useState(() => lastDays(DRIVE_STATS_DAYS.at(-1) ?? 90));
  const range = days.slice(-count);
  const stats = useShareStats(shareId, { from: range[0], to: range.at(-1) });
  const target = share.data?.target;
  usePageTour('stats', share.data !== undefined && stats.data !== undefined);
  const folderId = target?.type === 'folder' && !target.unavailable ? target.id : null;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link
        href={folderHref(null)}
        className="inline-flex h-11 items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" aria-hidden />
        {t('back')}
      </Link>

      {share.isError ? (
        <Alert variant="destructive">{describe(share.error)}</Alert>
      ) : (
        <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="min-w-0 space-y-1">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground">
              {t('eyebrow')}
            </p>
            {share.isPending ? (
              <Skeleton className="h-9 w-72 max-w-full" />
            ) : (
              <h1 className="font-display text-2xl font-bold tracking-[-0.02em] break-words sm:text-3xl">
                {folderId !== null ? (
                  <Link href={folderHref(folderId)} className="hover:underline">
                    {share.data.target.name}
                  </Link>
                ) : (
                  share.data.target.name
                )}
              </h1>
            )}
            <p className="text-sm text-muted-foreground">{t('hint')}</p>
          </div>
          <div
            role="radiogroup"
            aria-label={t('range')}
            data-tour="statsRange"
            className="flex self-start rounded-xl border border-border bg-surface p-1 md:self-auto dark:border-white/5"
          >
            {DRIVE_STATS_DAYS.map((d) => (
              <button
                key={d}
                type="button"
                role="radio"
                aria-checked={count === d}
                onClick={() => setCount(d)}
                className={cn(
                  'h-9 rounded-lg px-3 text-sm text-muted-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                  count === d
                    ? 'bg-accent font-semibold text-primary dark:text-cyan-300'
                    : 'hover:text-foreground',
                )}
              >
                {t('days', { count: d })}
              </button>
            ))}
          </div>
        </header>
      )}

      {share.data?.status === 'revoked' ? (
        <Alert variant="warning">{t('revokedNote')}</Alert>
      ) : null}

      {stats.isError ? (
        <div className="studio-card flex items-center justify-between gap-2 p-4 text-sm text-muted-foreground">
          <span>{describe(stats.error)}</span>
          <Button size="sm" variant="outline" onClick={() => void stats.refetch()}>
            <RotateCwIcon aria-hidden />
            {t('retry')}
          </Button>
        </div>
      ) : stats.data === undefined ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {[0, 1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32 rounded-2xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-2xl" />
          <span role="status" className="sr-only">
            {t('loading')}
          </span>
        </div>
      ) : (
        <StatsBody
          days={range}
          totals={stats.data.totals}
          byDate={new Map(stats.data.days.map((d) => [d.date, d]))}
          rolledUpAt={stats.data.rolledUpAt}
        />
      )}
    </div>
  );
}

function StatsBody({
  days,
  totals,
  byDate,
  rolledUpAt,
}: {
  days: string[];
  totals: ShareStatsValues;
  byDate: Map<string, ShareStatsValues>;
  rolledUpAt: string | null;
}) {
  const t = useTranslations('shareStats');
  const format = useFormatter();
  const formatBytes = useFormatBytes();
  const [metric, setMetric] = useState<ChartMetric>('visitors');
  const rows = days.map((date) => ({ date, ...(byDate.get(date) ?? EMPTY) }));
  const perPerson = (n: number, people: number) =>
    people === 0 ? null : Math.round((n / people) * 10) / 10;
  const scansEach = perPerson(totals.scans, totals.scanners);
  const downloadsEach = perPerson(totals.downloads, totals.uniqueDownloaders);

  return (
    <>
      <div data-tour="statsTiles" className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-5">
        <Tile
          label={t('visitors')}
          icon={<UsersIcon className="size-5" />}
          iconClass={SERIES.visitors.soft}
          value={format.number(totals.visitors)}
          footer={t('visitorsHint')}
        />
        <Tile
          label={t('scans')}
          icon={<ScanFaceIcon className="size-5" />}
          iconClass={SERIES.scans.soft}
          value={format.number(totals.scans)}
          footer={
            scansEach === null
              ? t('nobody')
              : t('byPeople', { people: totals.scanners, each: scansEach })
          }
        />
        <Tile
          label={t('downloads')}
          icon={<DownloadIcon className="size-5" />}
          iconClass={SERIES.downloads.soft}
          value={format.number(totals.downloads)}
          footer={
            downloadsEach === null
              ? t('nobody')
              : t('byPeople', { people: totals.uniqueDownloaders, each: downloadsEach })
          }
        />
        <Tile
          label={t('zips')}
          icon={<FileArchiveIcon className="size-5" />}
          iconClass="bg-muted text-muted-foreground"
          value={format.number(totals.zips)}
          footer={t('zipsHint')}
        />
        <Tile
          label={t('bytesOut')}
          icon={<SendIcon className="size-5" />}
          iconClass="bg-muted text-muted-foreground"
          value={formatBytes(totals.bytesOut)}
          footer={t('bytesOutHint')}
          className="col-span-2 lg:col-span-1"
        />
      </div>

      <div className="grid gap-3 lg:grid-cols-3">
        <DailyChart rows={rows} metric={metric} onMetric={setMetric} />
        <Journey totals={totals} />
      </div>

      <DailyTable rows={rows} />

      <p className="text-xs text-muted-foreground">
        {t('note')}
        {rolledUpAt !== null
          ? ` ${t('rolledUpAt', {
              time: format.dateTime(new Date(rolledUpAt), {
                dateStyle: 'medium',
                timeStyle: 'short',
              }),
            })}`
          : null}
      </p>
    </>
  );
}

function Tile({
  label,
  icon,
  iconClass,
  value,
  footer,
  className,
}: {
  label: string;
  icon: ReactNode;
  iconClass: string;
  value: string;
  footer: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        'studio-card flex min-h-32 min-w-0 flex-col justify-between gap-3 p-3 sm:p-4',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-xs font-semibold tracking-wide text-muted-foreground">{label}</p>
          <p className="font-display text-2xl leading-none font-bold tracking-[-0.03em] tabular-nums sm:text-3xl">
            {value}
          </p>
        </div>
        <span
          className={cn(
            'flex size-8 shrink-0 items-center justify-center rounded-xl sm:size-10',
            iconClass,
          )}
          aria-hidden
        >
          {icon}
        </span>
      </div>
      <p className="text-xs text-muted-foreground">{footer}</p>
    </div>
  );
}

/**
 * The days of one measure as bars, chosen above the chart: a top line at a round number, its
 * half, the baseline, a few dates under it, and the day's number on hover or touch.
 */
function DailyChart({
  rows,
  metric,
  onMetric,
}: {
  rows: (ShareStatsValues & { date: string })[];
  metric: ChartMetric;
  onMetric: (metric: ChartMetric) => void;
}) {
  const t = useTranslations('shareStats');
  const format = useFormatter();
  const titleId = useId();
  const [hover, setHover] = useState<number | null>(null);
  const values = rows.map((r) => r[metric]);
  const top = niceMax(Math.max(0, ...values));
  const total = values.reduce((sum, v) => sum + v, 0);
  const hovered = hover === null ? undefined : rows[hover];
  const n = rows.length;
  // Five dates under the chart at most, the first and the last among them.
  const ticks = [...new Set([0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(f * (n - 1))))];
  const short = (date: string) => format.dateTime(dateOf(date), { day: 'numeric', month: 'short' });

  return (
    <section
      aria-labelledby={titleId}
      data-tour="statsChart"
      className="studio-card min-w-0 space-y-4 p-3 sm:p-4 lg:col-span-2"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={titleId} className="text-base font-semibold">
          {t('daily')}
        </h2>
        <div
          role="radiogroup"
          aria-label={t('chartMetric')}
          className="flex rounded-xl border border-border bg-background/40 p-1 dark:border-white/5"
        >
          {(['visitors', 'scans', 'downloads'] as const).map((m) => (
            <button
              key={m}
              type="button"
              role="radio"
              aria-checked={metric === m}
              onClick={() => onMetric(m)}
              className={cn(
                'flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm text-muted-foreground transition-colors outline-none focus-visible:ring-2 focus-visible:ring-ring',
                metric === m ? 'bg-accent font-semibold text-foreground' : 'hover:text-foreground',
              )}
            >
              <span className={cn('size-2 rounded-full', SERIES[m].fill)} aria-hidden />
              {t(m)}
            </button>
          ))}
        </div>
      </div>

      <p className="h-5 text-sm tabular-nums" aria-live="polite">
        {hovered === undefined ? (
          <span className="text-muted-foreground">
            {t('chartTotal', { metric: t(metric), count: total })}
          </span>
        ) : (
          <>
            <span className="text-muted-foreground">
              {format.dateTime(dateOf(hovered.date), {
                weekday: 'short',
                day: 'numeric',
                month: 'short',
              })}
              {' · '}
            </span>
            <span className="font-semibold">{format.number(hovered[metric])}</span>
          </>
        )}
      </p>

      <div className="flex gap-2" aria-hidden>
        <div className="flex h-56 w-8 shrink-0 flex-col justify-between text-right text-[11px] text-muted-foreground tabular-nums">
          <span className="-translate-y-1/2">{format.number(top)}</span>
          <span>{format.number(top / 2)}</span>
          <span className="translate-y-1/2">0</span>
        </div>
        <div className="min-w-0 flex-1">
          <div className="relative h-56" onMouseLeave={() => setHover(null)}>
            <span className="absolute inset-x-0 top-0 border-t border-dashed border-border dark:border-white/10" />
            <span className="absolute inset-x-0 top-1/2 border-t border-dashed border-border dark:border-white/10" />
            <span className="absolute inset-x-0 bottom-0 border-t border-border dark:border-white/15" />
            <div className={cn('absolute inset-0 flex items-end', n <= 31 ? 'gap-1' : 'gap-[2px]')}>
              {values.map((v, i) => (
                <div
                  key={rows[i]?.date}
                  className="flex h-full min-w-0 flex-1 items-end"
                  onMouseEnter={() => setHover(i)}
                  onTouchStart={() => setHover(i)}
                >
                  <div
                    className={cn(
                      'w-full rounded-t-[4px] transition-opacity',
                      SERIES[metric].fill,
                      hover !== null && hover !== i && 'opacity-35',
                    )}
                    style={{ height: v === 0 ? 0 : `max(2px, ${(v / top) * 100}%)` }}
                  />
                </div>
              ))}
            </div>
          </div>
          <div className="relative mt-1.5 h-4 text-[11px] text-muted-foreground">
            {ticks.map((i) => (
              <span
                key={i}
                className={cn(
                  'absolute whitespace-nowrap',
                  i === 0 ? 'left-0' : i === n - 1 ? 'right-0' : '-translate-x-1/2',
                )}
                style={i === 0 || i === n - 1 ? undefined : { left: `${((i + 0.5) / n) * 100}%` }}
              >
                {short(rows[i]?.date ?? '')}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * What the visitors did: opened the page, scanned their face, downloaded. Distinct people are
 * counted per day (share_daily_stats), so the bars compare like with like.
 */
function Journey({ totals }: { totals: ShareStatsValues }) {
  const t = useTranslations('shareStats');
  const format = useFormatter();
  const titleId = useId();
  const base = totals.visitors;
  const steps = [
    { id: 'visited', count: totals.visitors, fill: SERIES.visitors.fill },
    { id: 'scanned', count: totals.scanners, fill: SERIES.scans.fill },
    { id: 'downloaded', count: totals.uniqueDownloaders, fill: SERIES.downloads.fill },
  ] as const;
  return (
    <section
      aria-labelledby={titleId}
      data-tour="statsJourney"
      className="studio-card min-w-0 space-y-4 p-3 sm:p-4"
    >
      <div className="space-y-1">
        <h2 id={titleId} className="text-base font-semibold">
          {t('journey.title')}
        </h2>
        <p className="text-xs text-muted-foreground">{t('journey.hint')}</p>
      </div>
      <ol className="space-y-4">
        {steps.map((step) => {
          const share = base === 0 ? 0 : Math.min(1, step.count / base);
          return (
            <li key={step.id} className="space-y-1.5">
              <div className="flex items-baseline justify-between gap-2 text-sm">
                <span>{t(`journey.${step.id}`)}</span>
                <span className="shrink-0 tabular-nums">
                  <span className="font-semibold">
                    {t('journey.people', { count: step.count })}
                  </span>
                  {step.id !== 'visited' && base > 0 ? (
                    <span className="ml-1.5 text-xs text-muted-foreground">
                      {format.number(share, { style: 'percent', maximumFractionDigits: 0 })}
                    </span>
                  ) : null}
                </span>
              </div>
              <div className="h-2.5 overflow-hidden rounded-full bg-muted dark:bg-white/5">
                <div
                  className={cn('h-full rounded-full', step.fill)}
                  style={{ width: step.count === 0 ? 0 : `max(4px, ${share * 100}%)` }}
                />
              </div>
            </li>
          );
        })}
      </ol>
      <p className="text-xs text-muted-foreground">{t('journey.note')}</p>
    </section>
  );
}

/** Every day's numbers, newest first, folded away until asked for. */
function DailyTable({ rows }: { rows: (ShareStatsValues & { date: string })[] }) {
  const t = useTranslations('shareStats');
  const format = useFormatter();
  const formatBytes = useFormatBytes();
  const active = rows.filter((r) => r.visitors + r.scans + r.downloads + r.zips > 0).reverse();
  const columns = [
    'visitors',
    'scanners',
    'scans',
    'uniqueDownloaders',
    'downloads',
    'zips',
    'bytesOut',
  ] as const;
  return (
    <details className="studio-card group p-3 sm:p-4">
      <summary className="flex h-9 cursor-pointer list-none items-center justify-between gap-2 text-base font-semibold [&::-webkit-details-marker]:hidden">
        {t('table')}
        <span className="text-xs font-normal text-muted-foreground group-open:hidden">
          {t('tableShow')}
        </span>
      </summary>
      {active.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">{t('empty')}</p>
      ) : (
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm tabular-nums">
            <thead>
              <tr className="border-b border-border text-left text-xs text-muted-foreground dark:border-white/10">
                <th scope="col" className="py-2 pr-3 font-medium">
                  {t('date')}
                </th>
                {columns.map((c) => (
                  <th key={c} scope="col" className="py-2 pr-3 font-medium whitespace-nowrap">
                    {t(`columns.${c}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {active.map((row) => (
                <tr
                  key={row.date}
                  className="border-b border-border last:border-0 dark:border-white/5"
                >
                  <th scope="row" className="py-2 pr-3 text-left font-normal whitespace-nowrap">
                    {format.dateTime(dateOf(row.date), { dateStyle: 'medium' })}
                  </th>
                  {columns.map((c) => (
                    <td key={c} className="py-2 pr-3">
                      {c === 'bytesOut' ? formatBytes(row.bytesOut) : format.number(row[c])}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </details>
  );
}
