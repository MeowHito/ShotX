'use client';

import { type DriveFolder, driveNameSchema, type OwnerShare } from '@shotx/shared';
import {
  Alert,
  Button,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from '@shotx/ui';
import { CheckIcon, CopyIcon, Loader2Icon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import {
  type FormEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { LinkDesignPicker } from '@/components/shares/link-design-picker';
import { LinkDisplayPicker } from '@/components/shares/link-display-picker';
import { ShareForm } from '@/components/shares/share-form';
import { SavedToast } from '@/components/studio/saved-toast';
import { useCreateEventLink } from '@/lib/drive/event-link';
import { useRenameItem } from '@/lib/drive/queries';
import { useErrorMessage } from '@/lib/errors/use-error-message';
import { useMe, useShares, useUpdateShare } from '@/lib/studio/queries';
import { EventCoverSection } from './event-cover';
import { EventStatusBadge } from './item-card';

/** The newest share of a folder that isn't revoked (shares come newest first). */
export function eventLink(shares: readonly OwnerShare[]): OwnerShare | null {
  return shares.find((s) => s.status !== 'revoked') ?? null;
}

/**
 * The event editor (ADR 0016), a full-screen page (owner 2026-12-15) that lays out in columns as
 * the screen widens: the event's name and 2:3 cover (uploaded or one of its photos, ADR 0028) on
 * the left; its link on the right: publish / unpublish (the same link either way), the link
 * settings, the page design (changed in place, ADR 0019) and the event screen. An event without a
 * link gets one made with the default settings as soon as the editor opens (no "create link"
 * button); a new event already has it (NewMenu).
 */
export function EventDialog({
  folder,
  onOpenChange,
  onPublishedChange,
}: {
  folder: DriveFolder | null;
  onOpenChange: (open: boolean) => void;
  /** After publish or unpublish, for the drive's notice. */
  onPublishedChange?: (published: boolean, name: string) => void;
}) {
  const t = useTranslations();
  return (
    <Dialog open={folder !== null} onOpenChange={onOpenChange}>
      {folder !== null ? (
        <DialogContent
          closeLabel={t('common.close')}
          aria-describedby={undefined}
          className="inset-0 max-h-none grid-rows-[auto_minmax(0,1fr)] gap-0 overflow-hidden rounded-none bg-sidebar p-0 pb-0 sm:inset-0 sm:top-0 sm:left-0 sm:max-w-none sm:translate-x-0 sm:translate-y-0 sm:rounded-none sm:pb-0"
        >
          <DialogHeader className="border-b bg-background px-4 py-3.5 pr-14 sm:px-8">
            <div className="mx-auto flex w-full max-w-7xl min-w-0 items-baseline gap-3">
              <DialogTitle className="shrink-0">{t('event.dialog.title')}</DialogTitle>
              <span className="truncate text-sm text-muted-foreground">{folder.name}</span>
            </div>
          </DialogHeader>
          <div className="overflow-y-auto">
            <div className="mx-auto grid w-full max-w-7xl items-start gap-4 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:gap-6 sm:p-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)]">
              <div className="grid gap-4 sm:gap-6">
                <Panel>
                  <DetailsSection key={folder.id} folder={folder} />
                </Panel>
                <Panel>
                  <EventCoverSection folder={folder} />
                </Panel>
              </div>
              <LinkSection folder={folder} onPublishedChange={onPublishedChange} />
            </div>
          </div>
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

/** One card of the editor. */
function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-2xl border bg-background p-4 shadow-card sm:p-6 ${className ?? ''}`}>
      {children}
    </div>
  );
}

function DetailsSection({ folder }: { folder: DriveFolder }) {
  const td = useTranslations('event.dialog');
  const tv = useTranslations('validation');
  const describe = useErrorMessage();
  const id = useId();
  const rename = useRenameItem();
  const [name, setName] = useState(folder.name);
  const [message, setMessage] = useState<{ kind: 'info' | 'error'; text: string } | null>(null);
  const busy = rename.isPending;

  async function save(event: FormEvent) {
    event.preventDefault();
    const parsed = driveNameSchema.safeParse(name);
    if (!parsed.success) {
      setMessage({ kind: 'error', text: tv('invalidName') });
      return;
    }
    setMessage(null);
    try {
      if (parsed.data !== folder.name) {
        await rename.mutateAsync({ item: { kind: 'folder', id: folder.id }, name: parsed.data });
      }
      setMessage({ kind: 'info', text: td('saved') });
    } catch (err) {
      setMessage({ kind: 'error', text: describe(err) });
    }
  }

  return (
    <form onSubmit={(e) => void save(e)} className="grid gap-4" noValidate>
      <h3 className="text-sm font-semibold">{td('details')}</h3>
      <div className="grid gap-2">
        <Label htmlFor={`${id}-name`}>{td('name')}</Label>
        <Input
          id={`${id}-name`}
          value={name}
          maxLength={255}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      {message !== null ? (
        <Alert variant={message.kind === 'error' ? 'destructive' : 'default'} role="status">
          {message.text}
        </Alert>
      ) : null}
      <div className="flex justify-end">
        <Button type="submit" disabled={busy}>
          {td('save')}
        </Button>
      </div>
    </form>
  );
}

function LinkSection({
  folder,
  onPublishedChange,
}: {
  folder: DriveFolder;
  onPublishedChange?: (published: boolean, name: string) => void;
}) {
  const te = useTranslations('event');
  const describe = useErrorMessage();
  const me = useMe();
  const shares = useShares({ folderId: folder.id });
  const update = useUpdateShare();
  const createEventLink = useCreateEventLink();
  const [message, setMessage] = useState<{ kind: 'info' | 'error'; text: string } | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  /** The "saved" popup of the last settings save (its mode), keyed so each save pops again. */
  const [savedPopup, setSavedPopup] = useState<{ at: number; mode: OwnerShare['mode'] } | null>(
    null,
  );
  const tf = useTranslations('shareForm');
  const link = eventLink(shares.items);
  const faceSearchEnabled = me.data?.features.faceSearch ?? false;

  // No link yet (an older event, or making it with the event failed): make it now, once.
  const needsLink = !shares.isPending && !shares.isError && link === null;
  const tried = useRef(false);
  const makeLink = useCallback(async () => {
    setCreateError(null);
    try {
      await createEventLink(folder.id);
    } catch (err) {
      setCreateError(describe(err));
    }
  }, [createEventLink, folder.id, describe]);
  useEffect(() => {
    if (!needsLink || tried.current) return;
    tried.current = true;
    void makeLink();
  }, [needsLink, makeLink]);

  async function setPaused(paused: boolean) {
    if (link === null) return;
    setMessage(null);
    try {
      await update.mutateAsync({ id: link.id, body: { paused } });
      onPublishedChange?.(!paused, folder.name);
    } catch (err) {
      setMessage({ kind: 'error', text: describe(err) });
    }
  }

  async function copy(url: string) {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard (an insecure page): the link stays selectable.
    }
  }

  return (
    <div className="grid min-w-0 gap-4 sm:gap-6">
      <Panel>
        <section className="grid gap-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">{te('dialog.link')}</h3>
            {/* The listing's status until the shares arrive, then the share's own. */}
            <EventStatusBadge
              folder={
                link === null
                  ? folder
                  : {
                      ...folder,
                      event: {
                        coverThumbUrl: null,
                        link: {
                          shareId: link.id,
                          status: link.status,
                          path: link.path,
                          url: link.url,
                        },
                      },
                    }
              }
            />
          </div>
          {message !== null ? (
            <Alert variant={message.kind === 'error' ? 'destructive' : 'default'} role="status">
              {message.text}
            </Alert>
          ) : null}
          {link !== null ? (
            <div className="flex flex-wrap items-center gap-2 rounded-xl border bg-sidebar p-2 pl-3">
              <span
                className="min-w-0 flex-1 truncate font-mono text-sm select-all"
                title={link.url}
              >
                {link.url}
              </span>
              <Button size="sm" variant="ghost" onClick={() => void copy(link.url)}>
                {copied ? <CheckIcon aria-hidden /> : <CopyIcon aria-hidden />}
                {copied ? te('qrDialog.copied') : te('copyLink')}
              </Button>
              {link.status === 'paused' ? (
                <Button size="sm" onClick={() => void setPaused(false)} disabled={update.isPending}>
                  {te('publish')}
                </Button>
              ) : (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => void setPaused(true)}
                  disabled={update.isPending}
                >
                  {te('unpublish')}
                </Button>
              )}
            </div>
          ) : createError !== null ? (
            <div className="grid justify-items-start gap-3">
              <Alert variant="destructive">{createError}</Alert>
              <Button size="sm" variant="outline" onClick={() => void makeLink()}>
                {te('dialog.retryLink')}
              </Button>
            </div>
          ) : shares.isError ? null : (
            <p className="flex items-center gap-2 text-sm text-muted-foreground" role="status">
              <Loader2Icon className="size-4 animate-spin" aria-hidden />
              {te('dialog.creatingLink')}
            </p>
          )}
        </section>
      </Panel>
      {link !== null ? (
        <div className="grid items-start gap-4 sm:gap-6 xl:grid-cols-2">
          <Panel>
            <section className="grid gap-4">
              <h3 className="text-sm font-semibold">{te('dialog.settings')}</h3>
              <ShareForm
                key={`${link.id}-${shares.dataUpdatedAt}`}
                kind="edit"
                showDesign={false}
                share={link}
                faceSearchEnabled={faceSearchEnabled}
                onSubmit={async (changes) => {
                  setMessage(null);
                  await update.mutateAsync({ id: link.id, body: changes });
                  // A popup, not the message above: the save button is far below it (owner, 2026-11-15).
                  setSavedPopup({ at: Date.now(), mode: changes.mode ?? link.mode });
                }}
              />
            </section>
          </Panel>
          <div className="grid gap-4 sm:gap-6">
            <Panel>
              <section className="grid gap-3">
                <h3 className="text-sm font-semibold">{te('dialog.design')}</h3>
                <LinkDesignPicker share={link} />
              </section>
            </Panel>
            <Panel>
              <section className="grid gap-3">
                <h3 className="text-sm font-semibold">{te('dialog.display')}</h3>
                <LinkDisplayPicker share={link} />
              </section>
            </Panel>
          </div>
        </div>
      ) : null}
      {savedPopup !== null ? (
        <SavedToast
          key={savedPopup.at}
          title={te('dialog.settingsSaved')}
          body={savedPopup.mode === 'face_only' ? tf('savedFaceOnly') : undefined}
          onDone={() => setSavedPopup(null)}
        />
      ) : null}
    </div>
  );
}
