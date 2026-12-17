'use client';

import {
  type MyPackage,
  packageDaysLeft,
  packageWarnings,
  photosRemaining,
  STUDIO_PACKAGE_PATH,
} from '@shotx/shared';
import { Alert, Button, buttonVariants, cn } from '@shotx/ui';
import { CalendarClockIcon, ImagePlusIcon, TicketIcon, XIcon } from 'lucide-react';
import Link from 'next/link';
import { useFormatter, useTranslations } from 'next-intl';
import { type ReactNode, useEffect, useState } from 'react';
import { useMyPackage } from '@/lib/packages/queries';
import type { AddOnKind } from './my-package-page';
import { UpgradeButton, UpgradeFlow } from './upgrade-dialog';

/** The chip's text: days left (or expired), and the photos used of the limit. */
function usePackageText(pkg: MyPackage, now: Date) {
  const t = useTranslations('studio.package');
  const days = packageDaysLeft({ expiresAt: new Date(pkg.expiresAt) }, now);
  const expired = pkg.expired || days === 0;
  return {
    expired,
    name: t('name', { name: pkg.name }),
    days: expired ? t('expired') : t('daysLeft', { days }),
    photos: t('photos', { used: pkg.photosUsed, limit: pkg.photoLimit }),
  };
}

/**
 * The photographer's package in the studio aside (ADR 0026): name · days left · photos used of
 * the limit, and the "upgrade" button whose popup sells more days, photos or a renewal (ADR 0032). Renders nothing for an unlimited
 * account (GET /me/package is null: every admin-created account) or before the answer arrives.
 * `compact`: the tablet rail (the upgrade popup's icon button, the text as its label).
 */
export function PackageChip({ compact = false, now }: { compact?: boolean; now?: Date }) {
  const pkg = useMyPackage();
  if (pkg.data === undefined || pkg.data === null) return null;
  return <PackageChipView pkg={pkg.data} compact={compact} now={now} />;
}

function PackageChipView({
  pkg,
  compact,
  now: fixedNow,
}: {
  pkg: MyPackage;
  compact: boolean;
  now?: Date;
}) {
  const t = useTranslations('studio.package');
  const format = useFormatter();
  const [now] = useState(() => fixedNow ?? new Date());
  const text = usePackageText(pkg, now);
  const expiresAt = t('expiresAt', {
    date: format.dateTime(new Date(pkg.expiresAt), { dateStyle: 'medium' }),
  });

  if (compact) {
    const label = `${text.name} · ${text.days} · ${text.photos}`;
    return (
      <div data-testid="package-chip" data-tour="packageChip" className="flex justify-center">
        <UpgradeButton pkg={pkg} expired={text.expired} now={now} compact label={label} />
      </div>
    );
  }

  return (
    <section
      aria-label={t('title')}
      data-testid="package-chip"
      data-tour="packageChip"
      data-expired={text.expired}
      className="space-y-1.5 text-xs"
    >
      <div className="flex items-center gap-2 text-sm font-medium">
        <TicketIcon className="size-4 text-muted-foreground" aria-hidden />
        <span className="min-w-0 truncate">{text.name}</span>
      </div>
      <p className="flex flex-wrap gap-x-1.5 text-muted-foreground">
        <span
          className={cn(text.expired && 'font-semibold text-destructive')}
          title={text.expired ? undefined : expiresAt}
        >
          {text.days}
        </span>
        <span aria-hidden>·</span>
        <span>{text.photos}</span>
      </p>
      <UpgradeButton pkg={pkg} expired={text.expired} now={now} />
    </section>
  );
}

/**
 * ADR 0026: the studio-wide notice while the package has expired. Uploads, new shares and face
 * indexing are refused and every share link is closed until the photographer renews; browsing,
 * renaming, deleting and their own downloads keep working.
 */
export function PackageExpiredBanner() {
  const t = useTranslations('studio.package');
  const pkg = useMyPackage();
  if (pkg.data === undefined || pkg.data === null || !pkg.data.expired) return null;
  return (
    <Alert
      variant="warning"
      className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
    >
      <span>{t('expiredBanner')}</span>
      <Link
        href={STUDIO_PACKAGE_PATH}
        className={cn(buttonVariants({ size: 'sm' }), 'h-11 shrink-0 rounded-full sm:h-9')}
      >
        {t('renew')}
      </Link>
    </Alert>
  );
}

/** Notices hidden with their ✕ for this browser session, by key (they return when it changes). */
const DISMISSED_KEY = 'snap.package-warnings.dismissed';

function readDismissed(): string[] {
  try {
    const raw = sessionStorage.getItem(DISMISSED_KEY);
    const list: unknown = raw === null ? [] : JSON.parse(raw);
    return Array.isArray(list) ? list.filter((k): k is string => typeof k === 'string') : [];
  } catch {
    return [];
  }
}

/** The current time, moved on every minute, so a notice appears without a reload. */
function useMinuteClock(fixed?: Date): Date {
  const [now, setNow] = useState(() => fixed ?? new Date());
  useEffect(() => {
    if (fixed !== undefined) return;
    const id = window.setInterval(() => setNow(new Date()), 60_000);
    return () => window.clearInterval(id);
  }, [fixed]);
  return now;
}

/**
 * The studio-wide "running out" notices (owner, 2026-12-15), each with a button that opens the
 * matching add-ons in a popup: the last day before the package expires (buy days), the last
 * PACKAGE_PHOTOS_WARNING photos (buy photos, can be hidden for the session), and no photos left
 * (buy photos, stays). Nothing for an unlimited account or an expired package (its own banner).
 */
export function PackageWarningBanners({ now: fixedNow }: { now?: Date } = {}) {
  const pkg = useMyPackage();
  const now = useMinuteClock(fixedNow);
  // Read once on the client; the notices wait for GET /me/package, so nothing renders on the server.
  const [dismissed, setDismissed] = useState<string[]>(readDismissed);
  if (pkg.data === undefined || pkg.data === null) return null;
  return (
    <PackageWarningsView
      pkg={pkg.data}
      now={now}
      dismissed={dismissed}
      onDismiss={(key) => {
        const next = [...dismissed, key];
        setDismissed(next);
        try {
          sessionStorage.setItem(DISMISSED_KEY, JSON.stringify(next));
        } catch {
          // Private mode or full storage: hidden until the page reloads.
        }
      }}
    />
  );
}

function PackageWarningsView({
  pkg,
  now,
  dismissed,
  onDismiss,
}: {
  pkg: MyPackage;
  now: Date;
  dismissed: string[];
  onDismiss: (key: string) => void;
}) {
  const t = useTranslations('studio.package');
  const format = useFormatter();
  const [buying, setBuying] = useState<AddOnKind | null>(null);
  const warn = packageWarnings(
    { expiresAt: new Date(pkg.expiresAt), photoLimit: pkg.photoLimit, photosUsed: pkg.photosUsed },
    now,
  );
  const daysKey = `days:${pkg.expiresAt}`;
  const photosKey = `photos:${pkg.photoLimit}`;
  const notices: ReactNode[] = [];
  if (warn.daysLow && !dismissed.includes(daysKey)) {
    const at = format.dateTime(new Date(pkg.expiresAt), {
      dateStyle: 'medium',
      timeStyle: 'short',
    });
    notices.push(
      <WarningNotice
        key="days"
        testId="package-warning-days"
        icon={<CalendarClockIcon className="size-5" aria-hidden />}
        text={t('warnDays', { date: at })}
        action={t('buyDays')}
        onAction={() => setBuying('days')}
        dismissLabel={t('dismiss')}
        onDismiss={() => onDismiss(daysKey)}
      />,
    );
  }
  if (warn.photosFull) {
    notices.push(
      <WarningNotice
        key="photos"
        testId="package-warning-photos-full"
        icon={<ImagePlusIcon className="size-5" aria-hidden />}
        text={t('warnPhotosFull', { limit: pkg.photoLimit })}
        action={t('buyPhotos')}
        onAction={() => setBuying('photos')}
        urgent
      />,
    );
  } else if (warn.photosLow && !dismissed.includes(photosKey)) {
    notices.push(
      <WarningNotice
        key="photos"
        testId="package-warning-photos"
        icon={<ImagePlusIcon className="size-5" aria-hidden />}
        text={t('warnPhotosLow', { count: photosRemaining(pkg) })}
        action={t('buyPhotos')}
        onAction={() => setBuying('photos')}
        dismissLabel={t('dismiss')}
        onDismiss={() => onDismiss(photosKey)}
      />,
    );
  }
  if (notices.length === 0 && buying === null) return null;
  return (
    <>
      {notices}
      <UpgradeFlow
        open={buying !== null}
        onOpenChange={(open) => {
          if (!open) setBuying(null);
        }}
        pkg={pkg}
        now={now}
        only={buying ?? undefined}
      />
    </>
  );
}

function WarningNotice({
  testId,
  icon,
  text,
  action,
  onAction,
  dismissLabel,
  onDismiss,
  urgent = false,
}: {
  testId: string;
  icon: ReactNode;
  text: string;
  action: string;
  onAction: () => void;
  dismissLabel?: string;
  onDismiss?: () => void;
  urgent?: boolean;
}) {
  return (
    <Alert
      variant={urgent ? 'destructive' : 'warning'}
      data-testid={testId}
      className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between"
    >
      <span className="flex items-start gap-2 sm:items-center">
        <span className="mt-0.5 shrink-0 sm:mt-0">{icon}</span>
        <span>{text}</span>
      </span>
      <span className="flex shrink-0 items-center gap-1">
        <Button size="sm" className="h-11 flex-1 rounded-full sm:h-9" onClick={onAction}>
          {action}
        </Button>
        {onDismiss !== undefined ? (
          <Button
            size="icon"
            variant="ghost"
            className="size-11 rounded-full sm:size-9"
            aria-label={dismissLabel}
            title={dismissLabel}
            onClick={onDismiss}
          >
            <XIcon aria-hidden />
          </Button>
        ) : null}
      </span>
    </Alert>
  );
}
