'use client';

import {
  DRIVE_OUTSIDE_EVENTS,
  type DriveUploadProblem,
  type DriveUploadsResponse,
  folderRefFromId,
} from '@shotx/shared';
import { Alert, Button, cn } from '@shotx/ui';
import {
  CircleAlertIcon,
  CircleCheckIcon,
  ImageOffIcon,
  LoaderIcon,
  type LucideIcon,
  RotateCcwIcon,
  XIcon,
} from 'lucide-react';
import { useFormatter, useTranslations } from 'next-intl';
import { useEffect, useId } from 'react';
import { useDismissUpload, useFolderChildren } from '@/lib/drive/queries';
import { useErrorMessage } from '@/lib/errors/use-error-message';
import { countEntries, type UploadEntry, useUploads } from '../upload/upload-context';

export type RecentTab = 'photos' | 'problems';

function Tile({
  icon: Icon,
  tone,
  label,
  value,
  hint,
  spin = false,
  pressed,
  onClick,
}: {
  icon: LucideIcon;
  tone: string;
  label: string;
  value: string;
  hint: string;
  spin?: boolean;
  /** With onClick: which list the page shows. */
  pressed?: boolean;
  onClick?: () => void;
}) {
  const body = (
    <>
      <span className="flex items-center gap-1.5 text-sm font-medium">
        <Icon className={cn('size-4 shrink-0', tone, spin && 'animate-spin')} aria-hidden />
        {label}
      </span>
      <span className="block text-2xl font-bold tabular-nums sm:text-3xl">{value}</span>
      <span className="block text-xs text-muted-foreground">{hint}</span>
    </>
  );
  const box = 'min-w-0 space-y-1 rounded-2xl border bg-sidebar p-3 text-left sm:p-4';
  if (onClick === undefined) return <div className={box}>{body}</div>;
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        box,
        'outline-none hover:border-primary focus-visible:ring-2 focus-visible:ring-ring',
        pressed === true && 'border-primary ring-1 ring-primary',
      )}
    >
      {body}
    </button>
  );
}

/**
 * ADR 0036: how the uploads went: arrived, on their way, didn't make it. The first and the last
 * choose the list below. Files still in this browser's queue count before the server knows them.
 */
export function UploadStatusTiles({
  data,
  tab,
  onTab,
}: {
  data: DriveUploadsResponse;
  tab: RecentTab;
  onTab: (tab: RecentTab) => void;
}) {
  const ts = useTranslations('recent.status');
  const format = useFormatter();
  const { entries } = useUploads();
  const here = countEntries(entries);
  const { counts } = data;
  const uploading = Math.max(here.pending, counts.uploading);
  const working = uploading + counts.processing;
  const failed = counts.unfinished + counts.failed + here.failed;
  return (
    <div className="grid grid-cols-3 gap-2 sm:gap-3" data-tour="recentStatus">
      <Tile
        icon={CircleCheckIcon}
        tone="text-emerald-600 dark:text-emerald-400"
        label={ts('ready')}
        value={format.number(counts.ready)}
        hint={ts('readyHint')}
        pressed={tab === 'photos'}
        onClick={() => onTab('photos')}
      />
      <Tile
        icon={LoaderIcon}
        tone="text-blue-600 dark:text-blue-400"
        spin={working > 0}
        label={ts('working')}
        value={format.number(working)}
        hint={
          working === 0
            ? ts('workingNone')
            : ts('workingHint', { uploading, processing: counts.processing })
        }
      />
      <Tile
        icon={CircleAlertIcon}
        tone={failed > 0 ? 'text-destructive' : 'text-muted-foreground'}
        label={ts('failed')}
        value={format.number(failed)}
        hint={failed === 0 ? ts('failedNone') : ts('failedHint')}
        pressed={tab === 'problems'}
        onClick={() => onTab('problems')}
      />
    </div>
  );
}

/** Which event's photos the page shows; the order in one event is its share page's order. */
export function EventFilter({
  value,
  outside,
  onChange,
}: {
  value: string | null;
  /** Photos outside every event; the choice is offered while there are any. */
  outside: number;
  onChange: (event: string | null) => void;
}) {
  const t = useTranslations('recent');
  const id = useId();
  const listing = useFolderChildren(folderRefFromId(null));
  const events = listing.items.filter((i) => i.kind === 'folder');
  // Folders come before files: more pages only while they are all folders.
  const more = events.length === listing.items.length && listing.hasNextPage;
  const { isFetchingNextPage, fetchNextPage } = listing;
  useEffect(() => {
    if (more && !isFetchingNextPage) void fetchNextPage();
  }, [more, isFetchingNextPage, fetchNextPage]);
  return (
    <div className="flex min-w-0 items-center gap-2" data-tour="recentEvent">
      <label htmlFor={id} className="shrink-0 text-sm font-medium">
        {t('event')}
      </label>
      <select
        id={id}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value === '' ? null : e.target.value)}
        className="h-11 w-full max-w-72 min-w-0 truncate rounded-md border bg-background px-3 text-sm sm:h-9"
      >
        <option value="">{t('allEvents')}</option>
        {events.map((event) => (
          <option key={event.id} value={event.id}>
            {event.name}
          </option>
        ))}
        {outside > 0 || value === DRIVE_OUTSIDE_EVENTS ? (
          <option value={DRIVE_OUTSIDE_EVENTS}>{t('outsideOption', { count: outside })}</option>
        ) : null}
      </select>
    </div>
  );
}

/** Photos outside every event are on no share page: say so, and show which. */
export function OutsideNotice({ count, onShow }: { count: number; onShow: () => void }) {
  const t = useTranslations('recent');
  return (
    <Alert className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-amber-500/50 bg-amber-500/10">
      <span className="min-w-0 flex-1 basis-64">{t('outsideNotice', { count })}</span>
      <Button size="sm" variant="outline" className="h-11 sm:h-9" onClick={onShow}>
        {t('outsideShow')}
      </Button>
    </Alert>
  );
}

function LocalProblem({ entry }: { entry: UploadEntry }) {
  const tu = useTranslations('upload');
  const describe = useErrorMessage();
  const { retry, cancel } = useUploads();
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
      <ImageOffIcon className="size-5 shrink-0 text-destructive" aria-hidden />
      <div className="min-w-0 flex-1 basis-48">
        <p className="truncate text-sm font-medium" title={entry.name}>
          {entry.name}
        </p>
        <p className="text-xs text-destructive">{describe(entry.error)}</p>
      </div>
      {entry.status === 'error' ? (
        <Button
          size="sm"
          variant="outline"
          className="h-11 sm:h-9"
          onClick={() => retry(entry.id)}
          aria-label={tu('retry', { name: entry.name })}
        >
          <RotateCcwIcon aria-hidden />
          {tu('retryShort')}
        </Button>
      ) : null}
      <Button
        size="icon"
        variant="ghost"
        className="size-11 sm:size-9"
        onClick={() => cancel(entry.id)}
        aria-label={tu('cancel', { name: entry.name })}
      >
        <XIcon aria-hidden />
      </Button>
    </li>
  );
}

function ServerProblem({ problem }: { problem: DriveUploadProblem }) {
  const tp = useTranslations('recent.problems');
  const t = useTranslations('recent');
  const format = useFormatter();
  const dismiss = useDismissUpload();
  const describe = useErrorMessage();
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
      <ImageOffIcon
        className={cn(
          'size-5 shrink-0',
          problem.uploadedAgain ? 'text-muted-foreground' : 'text-destructive',
        )}
        aria-hidden
      />
      <div className="min-w-0 flex-1 basis-48">
        <p className="truncate text-sm font-medium" title={problem.name}>
          {problem.name}
        </p>
        <p className="text-xs text-muted-foreground">
          {tp(problem.reason)} ·{' '}
          {format.dateTime(new Date(problem.createdAt), {
            dateStyle: 'medium',
            timeStyle: 'short',
          })}{' '}
          · {problem.event?.name ?? t('outside')}
        </p>
        {dismiss.isError ? (
          <p className="text-xs text-destructive" role="alert">
            {describe(dismiss.error)}
          </p>
        ) : null}
      </div>
      <span
        className={cn(
          'shrink-0 rounded-full px-2.5 py-1 text-xs font-medium',
          problem.uploadedAgain
            ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400'
            : 'bg-destructive/10 text-destructive',
        )}
      >
        {problem.uploadedAgain ? tp('have') : tp('sendAgain')}
      </span>
      <Button
        size="icon"
        variant="ghost"
        className="size-11 sm:size-9"
        disabled={dismiss.isPending}
        onClick={() => dismiss.mutate(problem)}
        aria-label={tp('dismiss', { name: problem.name })}
        title={tp('dismissHint')}
      >
        <XIcon aria-hidden />
      </Button>
    </li>
  );
}

/** The uploads that didn't make it: this browser's first (they can be retried), then the rest. */
export function UploadProblems({ data }: { data: DriveUploadsResponse }) {
  const tp = useTranslations('recent.problems');
  const { entries, retryAll } = useUploads();
  const local = entries.filter((e) => e.status === 'error' || e.status === 'rejected');
  const { retryable } = countEntries(entries);
  const total = data.counts.unfinished + data.counts.failed;
  if (local.length === 0 && data.problems.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed bg-sidebar px-6 py-16 text-center">
        <p className="text-base font-medium">{tp('empty')}</p>
      </div>
    );
  }
  return (
    <section aria-label={tp('title')} className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">{tp('help')}</p>
        {retryable > 1 ? (
          <Button size="sm" variant="outline" className="h-11 sm:h-9" onClick={retryAll}>
            <RotateCcwIcon aria-hidden />
            {tp('retryAll', { count: retryable })}
          </Button>
        ) : null}
      </div>
      <ul className="divide-y rounded-2xl border bg-sidebar">
        {local.map((entry) => (
          <LocalProblem key={entry.id} entry={entry} />
        ))}
        {data.problems.map((problem) => (
          <ServerProblem key={problem.id} problem={problem} />
        ))}
      </ul>
      {total > data.problems.length ? (
        <p className="text-sm text-muted-foreground">
          {tp('more', { shown: data.problems.length, total })}
        </p>
      ) : null}
    </section>
  );
}
