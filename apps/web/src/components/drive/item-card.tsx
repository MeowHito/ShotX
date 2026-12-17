'use client';

import type { DriveFile, DriveFolder, DriveItem } from '@shotx/shared';
import { Button, buttonVariants, Checkbox, cn } from '@shotx/ui';
import {
  BarChart3Icon,
  CalendarIcon,
  CopyIcon,
  FileWarningIcon,
  FolderIcon,
  ImageIcon,
  LinkIcon,
  LoaderIcon,
  type LucideIcon,
  PencilIcon,
  PlayIcon,
  QrCodeIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';
import {
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useEffect,
  useId,
  useRef,
} from 'react';
import { keepShiftClickFromSelectingText, type SelectKeys } from '@/lib/studio/selection';
import { useFormatBytes } from '@/lib/i18n/use-format';
import type { TourStepId } from '@/messages/tour';
import { EventPhotoCount, EventQr, EventStats } from './event-overview';

export type ItemLayout = 'grid' | 'list';

export interface ItemCardProps {
  item: DriveItem;
  selected: boolean;
  /** The checkbox (or a click on a file without onPrimaryClick); Shift / ⌘ / Ctrl come along. */
  onToggleSelect: (keys?: SelectKeys) => void;
  /** Folders open on click (the drive); null in the trash. */
  href: string | null;
  /** Second line, e.g. the purge date in the trash. */
  subtitle?: ReactNode;
  actions?: ReactNode;
  layout?: ItemLayout;
  /** Something is selected: checkboxes stay visible. */
  selectionMode?: boolean;
  /** Move keyboard focus here when this token changes (arrow keys; also on mount, for rows the
   * virtualizer renders only after scrolling to them). */
  focusRequest?: number;
  /**
   * Click on the item itself (not the checkbox or menu). The drive uses it for ⌘/Ctrl/Shift
   * multi-select; calling `preventDefault` keeps a folder link from opening. Without it, a file
   * click toggles its selection.
   */
  onPrimaryClick?: (event: MouseEvent) => void;
  /** Space (and Enter on files): show the item's details. */
  onPreview?: () => void;
  /** Show the selection checkbox (false on search lists). */
  selectable?: boolean;
  /** The checkbox shows all the time, not only on hover (Recent, owner 2026-11-13). */
  checkboxAlwaysVisible?: boolean;
  /**
   * Folders as events (ADR 0016): cover, created date, link status, QR and edit. Without it a
   * folder is a plain folder tile (search, recent, move).
   */
  eventActions?: EventActions;
}

export interface EventActions {
  onEdit: () => void;
  /** Null while the event has no link (the QR button is disabled). */
  onQr: (() => void) | null;
  /**
   * ADR 0024: this event's numbers: the link's page (`href`), or `onNoLink` (the edit dialog,
   * where the link is made) while it has none.
   */
  stats?: { href: string | null; onNoLink: () => void };
  /** ADR 0024: copy the event's link; null while it has none. */
  onCopyLink?: (() => void) | null;
  /**
   * The wide card (grid layout on md+, owner 2026-12-03/04): cover on the left, the QR, screen
   * and visitors overview beside it, and every action as an icon row along the bottom.
   */
  overview?: boolean;
  /** The icon row of the wide card: everything the ⋮ menu had (owner 2026-12-04). */
  tools?: EventTool[];
}

/** One icon of the wide event card's action row; hovering shows its label and what it does. */
export interface EventTool {
  id: string;
  label: string;
  /** One short line under the label in the tooltip. */
  detail: string;
  icon: LucideIcon;
  /** Tools of one group sit together; a divider separates groups. `danger` goes to the far end. */
  group: 'link' | 'manage' | 'danger';
  onSelect?: () => void;
  /** A link instead of a button. */
  href?: string;
  disabled?: boolean;
  destructive?: boolean;
}

/**
 * Height of the wide event card (and its grid row): the 192 px cover beside the name and QR, the
 * 130 px visitors and totals, and one 36 px row of icons, with gaps, padding and borders.
 */
export const EVENT_WIDE_CARD_PX = 402;

/** The guided tour's step about each icon (lib/tour/tours). */
const TOOL_TOUR: Record<string, TourStepId> = {
  edit: 'cardEdit',
  publish: 'cardPublish',
  qr: 'cardQr',
  stats: 'cardStats',
  'copy-link': 'cardCopyLink',
  download: 'cardDownload',
  trash: 'cardTrash',
};

/** An icon button with a tooltip (label and one line of detail) above it, after a short hover. */
function ToolButton({ tool, align }: { tool: EventTool; align: 'start' | 'center' | 'end' }) {
  const tipId = useId();
  const Icon = tool.icon;
  const className = cn(
    buttonVariants({ variant: 'ghost', size: 'icon' }),
    'size-8 text-muted-foreground hover:text-foreground @min-[300px]:size-9',
    tool.destructive && 'hover:bg-destructive/10 hover:text-destructive',
    tool.disabled && 'pointer-events-none opacity-40',
  );
  return (
    <span className="group/tip relative flex" data-tour={TOOL_TOUR[tool.id]}>
      {tool.href !== undefined && !tool.disabled ? (
        <Link
          href={tool.href}
          className={className}
          aria-label={tool.label}
          aria-describedby={tipId}
        >
          <Icon aria-hidden />
        </Link>
      ) : (
        <button
          type="button"
          className={className}
          onClick={tool.onSelect}
          aria-disabled={tool.disabled || undefined}
          tabIndex={tool.disabled ? -1 : undefined}
          aria-label={tool.label}
          aria-describedby={tipId}
        >
          <Icon aria-hidden />
        </button>
      )}
      <span
        id={tipId}
        role="tooltip"
        className={cn(
          'pointer-events-none absolute bottom-full z-30 mb-2 w-max max-w-60 translate-y-1 rounded-lg border bg-popover px-2.5 py-1.5 text-left opacity-0 shadow-lg transition duration-150',
          'group-hover/tip:translate-y-0 group-hover/tip:opacity-100 group-hover/tip:delay-300 group-has-focus-visible/tip:translate-y-0 group-has-focus-visible/tip:opacity-100',
          align === 'start' ? 'left-0' : align === 'end' ? 'right-0' : 'left-1/2 -translate-x-1/2',
        )}
      >
        <span className="block text-xs font-semibold text-popover-foreground">{tool.label}</span>
        <span className="block text-[11px] leading-4 text-muted-foreground">{tool.detail}</span>
      </span>
    </span>
  );
}

/**
 * The wide card's icons in one row (owner 2026-12-17, was two): the link's tools, a divider, managing
 * the event, and the trash at the far end. The icons go from 36 to 32 px on the narrowest cards.
 */
function ToolRow({
  tools,
  label,
  bare = false,
}: {
  tools: EventTool[];
  label: string;
  /** No divider above (the list row, where the icons sit at the end). */
  bare?: boolean;
}) {
  const link = tools.filter((t) => t.group === 'link');
  const manage = tools.filter((t) => t.group === 'manage');
  const danger = tools.filter((t) => t.group === 'danger');
  const count = link.length + manage.length;
  const alignOf = (i: number): 'start' | 'center' | 'end' =>
    i < 2 ? 'start' : i >= count - 2 ? 'end' : 'center';
  return (
    <div
      role="toolbar"
      aria-label={label}
      className={cn(
        'flex items-center gap-0.5',
        // A size container only when it spans the card: a shrink-0 one would collapse to 0.
        !bare && '@container border-t border-border pt-1.5 dark:border-white/5',
        bare && 'shrink-0',
      )}
    >
      {link.map((tool, i) => (
        <ToolButton key={tool.id} tool={tool} align={alignOf(i)} />
      ))}
      {link.length > 0 && manage.length > 0 ? (
        <span className="mx-0.5 h-5 w-px shrink-0 bg-border dark:bg-white/10" aria-hidden />
      ) : null}
      {manage.map((tool, i) => (
        <ToolButton key={tool.id} tool={tool} align={alignOf(link.length + i)} />
      ))}
      <span className="ml-auto flex items-center gap-0.5">
        {danger.map((tool) => (
          <ToolButton key={tool.id} tool={tool} align="end" />
        ))}
      </span>
    </div>
  );
}

/** A link path as people read it: Thai slugs decoded from their %E0%B8… form. */
function readablePath(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

/** The status of an event's link (ADR 0016): none, published, unpublished or expired. */
export type EventStatus = 'none' | 'active' | 'paused' | 'expired';

export function eventStatusOf(folder: DriveFolder): EventStatus {
  const status = folder.event?.link?.status;
  return status === undefined || status === 'revoked' ? 'none' : status;
}

const STATUS_DOT: Record<EventStatus, string> = {
  none: 'bg-muted-foreground/40',
  active: 'bg-emerald-500',
  paused: 'bg-amber-500',
  expired: 'bg-destructive',
};

/** A coloured dot and the status label. */
export function EventStatusBadge({ folder }: { folder: DriveFolder }) {
  const ts = useTranslations('event.status');
  const status = eventStatusOf(folder);
  return (
    <span
      className={cn(
        'inline-flex max-w-full items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium whitespace-nowrap',
        status === 'active' ? 'text-foreground' : 'text-muted-foreground',
      )}
      data-status={status}
    >
      <span className={cn('size-2 shrink-0 rounded-full', STATUS_DOT[status])} aria-hidden />
      <span className="truncate">{ts(status)}</span>
    </span>
  );
}

/** The QR and edit buttons of an event (the menu keeps everything else). */
function EventButtons({
  name,
  actions,
  labels,
}: {
  name: string;
  actions: EventActions;
  labels: 'icon' | 'full';
}) {
  const te = useTranslations('event');
  return (
    <span className="flex shrink-0 items-center gap-1">
      <Button
        type="button"
        size="icon"
        variant="ghost"
        className="size-9 max-sm:hidden"
        disabled={actions.onQr === null}
        data-tour="cardQr"
        onClick={() => actions.onQr?.()}
        aria-label={te('qrFor', { name })}
        title={actions.onQr === null ? te('noLink') : te('qr')}
      >
        <QrCodeIcon aria-hidden />
      </Button>
      {actions.stats !== undefined && actions.stats.href === null ? (
        <Button
          type="button"
          size="icon"
          variant="ghost"
          className="size-9 max-sm:hidden"
          onClick={actions.stats.onNoLink}
          data-tour="cardStats"
          aria-label={te('statsFor', { name })}
          title={te('stats')}
        >
          <BarChart3Icon aria-hidden />
        </Button>
      ) : actions.stats !== undefined && actions.stats.href !== null ? (
        <Link
          href={actions.stats.href}
          data-tour="cardStats"
          className={cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'size-9 max-sm:hidden')}
          aria-label={te('statsFor', { name })}
          title={te('stats')}
        >
          <BarChart3Icon aria-hidden />
        </Link>
      ) : null}
      <Button
        type="button"
        size={labels === 'full' ? 'sm' : 'icon'}
        variant="outline"
        className={labels === 'full' ? 'h-9 max-2xl:w-9 max-2xl:px-0' : 'size-9'}
        onClick={actions.onEdit}
        data-tour="cardEdit"
        aria-label={`${te('edit')} ${name}`}
        title={te('editEvent')}
      >
        <PencilIcon aria-hidden />
        {labels === 'full' ? <span className="max-2xl:sr-only">{te('edit')}</span> : null}
      </Button>
    </span>
  );
}

function Thumbnail({ file, small }: { file: DriveFile; small?: boolean }) {
  const t = useTranslations('drive');
  const src = file.thumbUrl ?? file.posterUrl;
  if (file.status === 'failed') {
    return (
      <FileWarningIcon
        className={cn('text-destructive', small ? 'size-5' : 'size-10')}
        aria-hidden
      />
    );
  }
  if (src === undefined) {
    return file.status === 'ready' ? (
      <ImageIcon
        className={cn('text-muted-foreground', small ? 'size-5' : 'size-10')}
        aria-hidden
      />
    ) : (
      <LoaderIcon
        className={cn('animate-spin text-muted-foreground', small ? 'size-4' : 'size-8')}
        aria-hidden
      />
    );
  }
  return (
    <>
      {/* A signed media URL: served by the storage/CDN, never resized by the web server. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        loading="lazy"
        decoding="async"
        draggable={false}
        className="absolute inset-0 size-full object-cover"
      />
      {file.mediaKind === 'video' ? (
        <span
          className={cn(
            'absolute rounded-full bg-black/60 text-white',
            small ? 'right-0.5 bottom-0.5 p-0.5' : 'right-1.5 bottom-1.5 p-1',
          )}
        >
          <PlayIcon className={small ? 'size-2.5' : 'size-3.5'} aria-label={t('video')} />
        </span>
      ) : null}
    </>
  );
}

export function ItemCard({
  item,
  selected,
  onToggleSelect,
  href,
  subtitle,
  actions,
  layout = 'grid',
  selectionMode = false,
  focusRequest,
  onPrimaryClick,
  onPreview,
  selectable = true,
  checkboxAlwaysVisible = false,
  eventActions,
}: ItemCardProps) {
  const formatBytes = useFormatBytes();
  const t = useTranslations('drive');
  const te = useTranslations('event');
  const event = item.kind === 'folder' && eventActions !== undefined ? item : null;
  const cover = event?.event?.coverThumbUrl ?? null;
  const format = useFormatter();
  const primary = useRef<HTMLAnchorElement & HTMLButtonElement>(null);
  const statusLine =
    item.kind === 'file' && item.status !== 'ready' ? t(`fileStatus.${item.status}`) : null;

  useEffect(() => {
    if (focusRequest !== undefined) primary.current?.focus();
  }, [focusRequest]);

  const list = layout === 'list';
  const wide = !list && event !== null && eventActions?.overview === true;
  /** The detailed event row (list layout on md+, owner 2026-12-04): as much as the wide card. */
  const detailed = list && event !== null && eventActions?.overview === true;
  const linkPath =
    event?.event?.link != null && event.event.link.status !== 'revoked'
      ? readablePath(event.event.link.path)
      : null;
  const visual = (
    <div
      className={cn(
        'relative flex shrink-0 items-center justify-center overflow-hidden bg-muted',
        list
          ? detailed
            ? 'h-24 w-16 rounded-lg'
            : event !== null
              ? 'aspect-[2/3] w-12 rounded-lg sm:w-14'
              : 'size-10 rounded-md'
          : wide
            ? 'h-48 w-32 rounded-lg'
            : event !== null
              ? 'aspect-[2/3] w-full rounded-lg'
              : 'aspect-square w-full rounded-lg',
      )}
    >
      {cover !== null ? (
        // The cover's signed thumbnail (CDN), as for files.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cover}
          alt=""
          loading="lazy"
          decoding="async"
          draggable={false}
          className="absolute inset-0 size-full object-cover"
        />
      ) : item.kind === 'folder' ? (
        <FolderIcon
          className={cn('fill-primary/15 text-primary', list ? 'size-5' : 'size-14')}
          strokeWidth={1.5}
          aria-label={t('folder')}
        />
      ) : (
        <Thumbnail file={item} small={list} />
      )}
    </div>
  );

  function onKeyDown(event: KeyboardEvent) {
    if (onPreview === undefined || event.altKey || event.ctrlKey || event.metaKey) return;
    // Folders open with Enter (the link); Space shows details. Files: both show details.
    if (event.key === ' ' || (event.key === 'Enter' && href === null)) {
      event.preventDefault();
      onPreview();
    }
  }

  function onClick(event: MouseEvent) {
    if (onPrimaryClick !== undefined) onPrimaryClick(event);
    else if (href === null) onToggleSelect(event);
  }

  const focusRing =
    'outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background';
  const primaryClass = cn(
    'block min-w-0 text-left',
    focusRing,
    list
      ? 'flex flex-1 items-center gap-3 rounded-md py-1'
      : wide
        ? 'shrink-0 rounded-lg'
        : 'w-full rounded-lg',
  );
  const created = format.dateTime(new Date(item.createdAt), { dateStyle: 'medium' });
  const content =
    detailed && event !== null ? (
      <>
        {visual}
        <span className="min-w-0 flex-1 space-y-1">
          <span
            className="block truncate font-display text-base font-semibold tracking-[-0.01em]"
            title={item.name}
          >
            {item.name}
          </span>
          <span className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
            <CalendarIcon className="size-3.5 shrink-0" aria-hidden />
            {te('created', { date: created })}
          </span>
          <EventPhotoCount folderId={event.id} />
          <span className="flex min-w-0 items-center gap-2">
            <EventStatusBadge folder={event} />
            {linkPath !== null ? (
              <span className="flex min-w-0 items-center gap-1 font-mono text-xs text-primary dark:text-cyan-300">
                <LinkIcon className="size-3 shrink-0" aria-hidden />
                <span className="truncate">{linkPath}</span>
              </span>
            ) : null}
          </span>
        </span>
      </>
    ) : list && event !== null ? (
      <>
        {visual}
        <span className="min-w-0 flex-1 space-y-1">
          <span
            className="block truncate font-display text-base font-semibold tracking-[-0.01em]"
            title={item.name}
          >
            {item.name}
          </span>
          <span className="flex items-center gap-1.5 truncate text-xs text-muted-foreground">
            <CalendarIcon className="size-3.5 shrink-0" aria-hidden />
            {created}
          </span>
        </span>
      </>
    ) : list ? (
      <>
        {visual}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium" title={item.name}>
            {item.name}
          </span>
          {(subtitle ?? statusLine) ? (
            <span className="block truncate text-xs text-muted-foreground">
              {subtitle ?? statusLine}
            </span>
          ) : null}
        </span>
        <span className="hidden w-28 shrink-0 text-xs text-muted-foreground md:block">
          {format.dateTime(new Date(item.createdAt), { dateStyle: 'medium' })}
        </span>
        <span className="hidden w-20 shrink-0 text-right text-xs text-muted-foreground tabular-nums sm:block">
          {item.kind === 'file' ? formatBytes(item.sizeBytes) : '—'}
        </span>
      </>
    ) : (
      visual
    );

  const primaryElement =
    href !== null ? (
      <Link
        ref={primary}
        href={href}
        className={primaryClass}
        onClick={onClick}
        onMouseDown={keepShiftClickFromSelectingText}
        onKeyDown={onKeyDown}
        data-item-id={item.id}
        data-tour={event !== null ? 'cardOpen' : undefined}
        draggable={false}
      >
        {content}
      </Link>
    ) : (
      <button
        ref={primary}
        type="button"
        className={primaryClass}
        onClick={onClick}
        onMouseDown={keepShiftClickFromSelectingText}
        onKeyDown={onKeyDown}
        aria-pressed={selected}
        aria-label={t('select', { name: item.name })}
        data-item-id={item.id}
      >
        {content}
      </button>
    );

  const checkbox = !selectable ? null : (
    // A 44 px touch target around the 20 px box. Clicks are handled here, not by onCheckedChange,
    // so Shift (a range) and ⌘/Ctrl reach the list; the label's own padding counts as the box.
    // biome-ignore lint/a11y/noLabelWithoutControl: the Checkbox inside is the control.
    <label
      onClick={(event) => {
        event.preventDefault();
        onToggleSelect(event);
      }}
      onMouseDown={keepShiftClickFromSelectingText}
      data-tour={item.kind === 'file' ? 'eventSelect' : undefined}
      className={cn(
        'flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full transition-opacity',
        !list && 'absolute top-0.5 left-0.5',
        !selected &&
          !selectionMode &&
          !checkboxAlwaysVisible &&
          'lg:opacity-0 lg:group-hover:opacity-100 lg:group-focus-within:opacity-100 pointer-coarse:opacity-100 data-[tour-on]:opacity-100',
      )}
    >
      <Checkbox
        checked={selected}
        onClick={(event) => {
          // preventDefault: no toggle of its own (`checked` is ours); the label handles it once.
          event.preventDefault();
          event.stopPropagation();
          onToggleSelect(event);
        }}
        aria-label={t('select', { name: item.name })}
        className={cn(
          'shadow-sm',
          list
            ? 'border-2 border-input bg-background'
            : // Over a photo: a white box with a dark halo reads on light and dark pictures.
              'size-6 border-2 border-white bg-black/35 shadow-[0_0_0_1px_rgb(0_0_0/0.45),0_1px_4px_rgb(0_0_0/0.5)] data-[state=checked]:border-primary',
        )}
      />
    </label>
  );

  if (detailed && event !== null && eventActions !== undefined) {
    // The detailed event row (owner 2026-12-04): cover, name, date, status and link; the QR and
    // the week's visitors when the row has room (QR from 900 px, visitors from 700 px); then
    // every action as icons. The checkbox always shows.
    return (
      <div
        className={cn(
          '@container group h-full rounded-2xl border p-2 pr-3 transition-[border-color,background-color,box-shadow] duration-150',
          selected
            ? 'border-primary bg-accent'
            : 'border-border bg-surface hover:border-indigo-400/40 dark:border-white/5',
        )}
      >
        <div className="flex h-full items-center gap-3">
          {checkbox}
          {primaryElement}
          <div className="hidden w-[200px] shrink-0 @min-[900px]:block">
            <EventQr folder={event} onQr={eventActions.onQr} />
          </div>
          <div className="hidden w-44 shrink-0 @min-[700px]:block">
            <EventStats folder={event} compact />
          </div>
          {eventActions.tools !== undefined ? (
            <ToolRow tools={eventActions.tools} label={te('toolsFor', { name: item.name })} bare />
          ) : null}
        </div>
      </div>
    );
  }

  if (list && event !== null && eventActions !== undefined) {
    // The event row (ADR 0016, restyled by ADR 0024): cover, name and date, status and link chip,
    // then QR, stats, edit and the menu.
    const link = event.event?.link ?? null;
    return (
      <div
        className={cn(
          'group flex h-full items-center gap-2 rounded-2xl border p-2 pr-1.5 transition-[border-color,background-color,box-shadow] duration-150',
          selected
            ? 'border-primary bg-accent'
            : 'border-border bg-surface hover:border-indigo-400/40 dark:border-white/5',
        )}
      >
        {checkbox}
        {primaryElement}
        <span className="hidden min-w-0 flex-col items-start gap-1.5 md:flex md:w-44 2xl:w-56">
          <EventStatusBadge folder={event} />
          {link !== null ? (
            <span className="flex max-w-full items-center gap-1 rounded-md bg-muted py-0.5 pr-0.5 pl-2 font-mono text-xs text-primary dark:bg-background/70 dark:text-cyan-300">
              <LinkIcon className="size-3 shrink-0" aria-hidden />
              <span className="truncate">{link.path}</span>
              {eventActions.onCopyLink != null ? (
                <button
                  type="button"
                  onClick={eventActions.onCopyLink}
                  data-tour="cardCopyLink"
                  className="rounded p-1 text-muted-foreground hover:bg-foreground/10 hover:text-foreground"
                  aria-label={te('copyLinkOf', { name: item.name })}
                  title={te('copyLink')}
                >
                  <CopyIcon className="size-3" aria-hidden />
                </button>
              ) : null}
            </span>
          ) : null}
        </span>
        <EventButtons name={item.name} actions={eventActions} labels="full" />
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>
    );
  }

  if (wide && event !== null && eventActions !== undefined) {
    // The wide event card (owner 2026-12-04): three to a row, the cover beside the name and QR,
    // the visitors under them, the checkbox always shown and the menu's actions as icons along
    // the bottom.
    return (
      <div
        className={cn(
          'group relative flex h-full flex-col gap-2 rounded-2xl border bg-surface p-2 transition-[border-color,background-color,box-shadow] duration-200',
          selected
            ? 'border-primary bg-accent ring-1 ring-primary'
            : 'border-border hover:border-indigo-400/40 hover:shadow-card dark:border-white/5',
        )}
      >
        <div className="flex h-48 shrink-0 gap-3">
          {primaryElement}
          <div className="flex min-w-0 flex-1 flex-col pt-0.5">
            <p
              className="truncate font-display text-base font-semibold tracking-[-0.01em]"
              title={item.name}
            >
              {item.name}
            </p>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-muted-foreground">
              <CalendarIcon className="size-3.5 shrink-0" aria-hidden />
              {created}
            </p>
            <span className="mt-0.5 block">
              <EventPhotoCount folderId={event.id} />
            </span>
            <span className="mt-1.5 flex">
              <EventStatusBadge folder={event} />
            </span>
            <div className="mt-auto">
              <EventQr folder={event} onQr={eventActions.onQr} />
            </div>
          </div>
        </div>
        <EventStats folder={event} />
        {eventActions.tools !== undefined ? (
          <div className="mt-auto">
            <ToolRow tools={eventActions.tools} label={te('toolsFor', { name: item.name })} />
          </div>
        ) : null}
        {checkbox}
      </div>
    );
  }

  if (list) {
    return (
      <div
        className={cn(
          'group flex h-full items-center gap-1 rounded-lg border pr-1 transition-colors duration-150',
          selected ? 'border-primary bg-accent' : 'border-transparent hover:bg-muted',
        )}
      >
        {checkbox}
        {primaryElement}
        {actions ? <div className="shrink-0">{actions}</div> : null}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'group relative rounded-xl border bg-surface p-1.5 transition-[border-color,background-color,box-shadow] duration-200',
        selected
          ? 'border-primary bg-accent ring-1 ring-primary'
          : 'border-border hover:border-input/40 hover:shadow-card',
      )}
    >
      {primaryElement}
      {checkbox}
      {actions ? <div className="absolute top-1 right-1">{actions}</div> : null}
      {event !== null && eventActions !== undefined ? (
        // The event card (ADR 0016): name, created date, link status, QR and edit.
        <div className="space-y-1.5 px-1 pt-2 pb-0.5">
          <p className="truncate text-sm font-semibold" title={item.name}>
            {item.name}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {te('created', { date: created })}
          </p>
          <div className="flex items-center justify-between gap-1">
            <span className="min-w-0">
              <EventStatusBadge folder={event} />
            </span>
            <EventButtons name={item.name} actions={eventActions} labels="icon" />
          </div>
        </div>
      ) : (
        <div className="px-1 pt-2 pb-0.5">
          <p className="truncate text-sm font-medium" title={item.name}>
            {item.name}
          </p>
          <p className="truncate text-xs text-muted-foreground">{subtitle ?? statusLine ?? ' '}</p>
        </div>
      )}
    </div>
  );
}
