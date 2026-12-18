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
import { TourButton } from '@/components/tour/tour-button';
import { usePageTour } from '@/components/tour/tour-context';
import { useCreateEventLink } from '@/lib/drive/event-link';
import { readableUrl } from '@/lib/share/readable-url';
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
 * The event editor (ADR 0016), a full-screen page (owner 2026-12-15) read top to bottom in one
 * column: the event's name and 2:3 cover (uploaded or one of its photos, ADR 0028), its link with
 * publish / unpublish (the same link either way), the link settings, the page design (changed in
 * place, ADR 0019) and the event screen. An event without a
 * link gets one made with the default settings as soon as the editor opens (no "create link"
 * button); a new event already has it (NewCommands). The name's save button sits at the bottom right
 * of the screen and a save pops up "saved" (owner 2026-12-16). Every column is
 * `minmax(0,1fr)`, so a long link is cut with an ellipsis instead of widening the page.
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
          className="inset-0 max-h-none grid-rows-[auto_minmax(0,1fr)_auto] gap-0 overflow-hidden rounded-none bg-sidebar p-0 pb-0 sm:inset-0 sm:top-0 sm:left-0 sm:max-w-none sm:translate-x-0 sm:translate-y-0 sm:rounded-none sm:pb-0"
        >
          <EventEditor folder={folder} onPublishedChange={onPublishedChange} />
        </DialogContent>
      ) : null}
    </Dialog>
  );
}

function EventEditor({
  folder,
  onPublishedChange,
}: {
  folder: DriveFolder;
  onPublishedChange?: (published: boolean, name: string) => void;
}) {
  const t = useTranslations();
  const formId = useId();
  const rename = useRenameItem();
  return (
    <>
      <DialogHeader className="min-w-0 border-b bg-background px-4 py-3.5 pr-14 sm:px-8">
        <div className="mx-auto flex w-full max-w-3xl min-w-0 items-center gap-3">
          <DialogTitle className="shrink-0">{t('event.dialog.title')}</DialogTitle>
          <span className="truncate text-sm text-muted-foreground">{folder.name}</span>
          <TourButton className="-my-2 ml-auto" />
        </div>
      </DialogHeader>
      <div className="min-w-0 overflow-x-hidden overflow-y-auto">
        <div className="mx-auto grid w-full max-w-3xl grid-cols-[minmax(0,1fr)] gap-4 p-4 sm:gap-6 sm:p-8">
          <Panel>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-6">
              <DetailsSection key={folder.id} folder={folder} formId={formId} rename={rename} />
              <div className="border-t pt-6">
                <EventCoverSection folder={folder} />
              </div>
            </div>
          </Panel>
          <LinkSection folder={folder} onPublishedChange={onPublishedChange} />
        </div>
      </div>
      <div
        data-tour-fixed=""
        className="flex justify-end border-t bg-background px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:px-8"
      >
        <Button type="submit" form={formId} disabled={rename.isPending} data-tour="editorSave">
          {rename.isPending ? <Loader2Icon className="animate-spin" aria-hidden /> : null}
          {t('event.dialog.save')}
        </Button>
      </div>
    </>
  );
}

/** One card of the editor. */
function Panel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={`min-w-0 rounded-2xl border bg-background p-4 shadow-card sm:p-6 ${className ?? ''}`}
    >
      {children}
    </div>
  );
}

/** The event's name. Its save button is the editor's bottom bar (`form={formId}`). */
function DetailsSection({
  folder,
  formId,
  rename,
}: {
  folder: DriveFolder;
  formId: string;
  rename: ReturnType<typeof useRenameItem>;
}) {
  const td = useTranslations('event.dialog');
  const tv = useTranslations('validation');
  const describe = useErrorMessage();
  const id = useId();
  const [name, setName] = useState(folder.name);
  const [error, setError] = useState<string | null>(null);
  /** The "saved" popup, keyed so each save pops again. */
  const [savedAt, setSavedAt] = useState<number | null>(null);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (rename.isPending) return;
    const parsed = driveNameSchema.safeParse(name);
    if (!parsed.success) {
      setError(tv('invalidName'));
      return;
    }
    setError(null);
    try {
      if (parsed.data !== folder.name) {
        await rename.mutateAsync({ item: { kind: 'folder', id: folder.id }, name: parsed.data });
      }
      setSavedAt(Date.now());
    } catch (err) {
      setError(describe(err));
    }
  }

  return (
    <form
      id={formId}
      onSubmit={(e) => void save(e)}
      className="grid grid-cols-[minmax(0,1fr)] gap-4"
      noValidate
    >
      <h3 className="text-sm font-semibold">{td('details')}</h3>
      <div className="grid gap-2" data-tour="editorName">
        <Label htmlFor={`${id}-name`}>{td('name')}</Label>
        <Input
          id={`${id}-name`}
          value={name}
          maxLength={255}
          onChange={(e) => setName(e.target.value)}
        />
      </div>
      {error !== null ? (
        <Alert variant="destructive" role="status">
          {error}
        </Alert>
      ) : null}
      {savedAt !== null ? (
        <SavedToast key={savedAt} title={td('saved')} onDone={() => setSavedAt(null)} />
      ) : null}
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
  // ADR 0035: how the editor works, once everything in it shows.
  usePageTour('editor', link !== null);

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
      await navigator.clipboard.writeText(readableUrl(url));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // No clipboard (an insecure page): the link stays selectable.
    }
  }

  return (
    <div className="grid min-w-0 grid-cols-[minmax(0,1fr)] gap-4 sm:gap-6">
      <Panel>
        <section className="grid grid-cols-[minmax(0,1fr)] gap-4">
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
            <div
              data-tour="editorLink"
              className="flex min-w-0 flex-wrap items-center gap-2 rounded-xl border bg-sidebar p-2 pl-3"
            >
              {/* Thai shown as Thai; the copy button copies the escaped URL every app links. */}
              <span
                className="min-w-0 flex-1 basis-48 truncate text-sm select-all"
                title={readableUrl(link.url)}
              >
                {readableUrl(link.url)}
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
        <>
          <Panel>
            <section className="grid grid-cols-[minmax(0,1fr)] gap-4">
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
          <Panel>
            <section data-tour="editorDesign" className="grid grid-cols-[minmax(0,1fr)] gap-3">
              <h3 className="text-sm font-semibold">{te('dialog.design')}</h3>
              <LinkDesignPicker share={link} />
            </section>
          </Panel>
          <Panel>
            <section data-tour="editorDisplay" className="grid grid-cols-[minmax(0,1fr)] gap-3">
              <h3 className="text-sm font-semibold">{te('dialog.display')}</h3>
              <LinkDisplayPicker share={link} />
            </section>
          </Panel>
        </>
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
