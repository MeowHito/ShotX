'use client';

import { Button, cn } from '@shotx/ui';
import { CircleHelpIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useTour } from './tour-context';

/** "How to use": plays the tour of the page on the screen again. Nothing where there is none. */
export function TourButton({ className }: { className?: string }) {
  const t = useTranslations('tour');
  const tour = useTour();
  const page = tour?.page ?? null;
  if (tour === null || page === null) return null;
  return (
    <Button
      type="button"
      variant="ghost"
      className={cn('h-11 gap-1.5 px-3 text-muted-foreground max-sm:w-11 max-sm:px-0', className)}
      title={t('openHint')}
      data-tour="again"
      onClick={() => tour.start(page)}
    >
      <CircleHelpIcon className="size-5" aria-hidden />
      <span className="max-sm:sr-only">{t('open')}</span>
    </Button>
  );
}
