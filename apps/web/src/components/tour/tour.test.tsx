import type { FolderRef } from '@shotx/shared';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DriveBrowser } from '@/components/drive/drive-browser';
import { StudioShellView } from '@/components/studio/studio-shell';
import { forgetSeen, seenParts } from '@/lib/tour/tours';
import { th } from '@/messages/th';
import { FakeApi, type FakeApiOptions } from '../../../test/fake-api';
import { apiClientFor, renderWithProviders } from '../../../test/render';

const t = th.tour;
const WAIT = { timeout: 4000 };

function renderStudio(fake: FakeApi, folder: FolderRef = 'root') {
  return renderWithProviders(
    <StudioShellView pathname="/studio" user={null} onSearch={() => undefined}>
      <DriveBrowser folderRef={folder} />
    </StudioShellView>,
    { api: apiClientFor(fake.fetch) },
  );
}

const title = (id: keyof typeof t.steps) => ({ name: t.steps[id].title });
const tour = (id: keyof typeof t.steps) => screen.findByRole('dialog', title(id), WAIT);

beforeEach(() => {
  forgetSeen();
  // jsdom has no layout: every element counts as shown.
  vi.spyOn(Element.prototype, 'getClientRects').mockReturnValue([
    new DOMRect(0, 0, 10, 10),
  ] as unknown as DOMRectList);
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(100, 100, 120, 40),
  );
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

/** Past the guard that takes two quick taps as one. */
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 320)));

describe('guided tour (ADR 0035)', () => {
  it('starts by itself; the upload step says to choose the event first, marked important', async () => {
    const user = userEvent.setup();
    renderStudio(new FakeApi());
    await tour('welcome');
    await user.click(screen.getByRole('button', { name: t.next }));
    await tour('newEvent');
    await user.click(screen.getByRole('button', { name: t.next }));
    const upload = await tour('uploadFirst');
    expect(within(upload).getByText(t.important)).toBeInTheDocument();
    expect(upload).toHaveTextContent(t.steps.uploadFirst.body);
    expect(screen.getByTestId('tour-spot')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: t.back }));
    await tour('newEvent');
  });

  it('a tap on an empty area goes on, a double tap only once; the card itself does not', async () => {
    renderStudio(new FakeApi());
    await tour('welcome');
    await settle();
    fireEvent.click(screen.getByText(t.steps.welcome.body));
    await tour('welcome');
    fireEvent.click(screen.getByTestId('tour'));
    fireEvent.click(screen.getByTestId('tour'));
    await tour('newEvent');
  });

  it('skip ends it; it does not come back, but the help button plays it again', async () => {
    const user = userEvent.setup();
    const first = renderStudio(new FakeApi());
    await tour('welcome');
    await user.click(screen.getByRole('button', { name: t.skip }));
    expect(screen.queryByTestId('tour')).not.toBeInTheDocument();
    expect(seenParts()).toContain('events.start');
    first.unmount();

    renderStudio(new FakeApi());
    const help = await screen.findByRole('button', { name: t.open });
    await act(() => new Promise((resolve) => setTimeout(resolve, 900)));
    expect(screen.queryByTestId('tour')).not.toBeInTheDocument();
    await user.click(help);
    await tour('welcome');
    await user.keyboard('{Escape}');
    expect(screen.queryByTestId('tour')).not.toBeInTheDocument();
  });

  it('goes through to the last step, which closes it', async () => {
    const user = userEvent.setup();
    const fake = new FakeApi();
    fake.addFolder('City Run');
    renderStudio(fake);
    await tour('welcome');
    for (let i = 0; i < 40; i++) {
      const done = screen.queryByRole('button', { name: t.done });
      if (done !== null) break;
      await user.click(screen.getByRole('button', { name: t.next }));
    }
    await tour('again');
    await user.click(screen.getByRole('button', { name: t.done }));
    expect(screen.queryByTestId('tour')).not.toBeInTheDocument();
    expect(seenParts()).toContain('events.card');
  });

  it('explains the event card once there is one, not before', async () => {
    const user = userEvent.setup();
    const empty = renderStudio(new FakeApi());
    await tour('welcome');
    await user.click(screen.getByRole('button', { name: t.skip }));
    expect(seenParts()).not.toContain('events.card');
    empty.unmount();

    const fake = new FakeApi();
    fake.addFolder('City Run');
    renderStudio(fake);
    await tour('cardOpen');
  });

  it('inside an event: upload here, and keep the page open', async () => {
    const user = userEvent.setup();
    const fake = new FakeApi();
    const event = fake.addFolder('City Run');
    renderStudio(fake, event.id);
    expect(within(await tour('eventUpload')).getByText(t.important)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: t.next }));
    await user.click(screen.getByRole('button', { name: t.next }));
    await tour('eventWait');
  });

  it('over the event editor: closing the tour leaves the editor open', async () => {
    const user = userEvent.setup();
    const fake = new FakeApi();
    fake.addFolder('City Run');
    renderStudio(fake);
    await tour('welcome');
    await user.click(screen.getByRole('button', { name: t.skip }));
    await user.click((await screen.findAllByRole('button', { name: /แก้ไข/ }))[0] as HTMLElement);
    await tour('editorName');
    await user.keyboard('{Escape}');
    expect(screen.queryByTestId('tour')).not.toBeInTheDocument();
    expect(screen.getByRole('dialog', { name: th.event.dialog.title })).toBeInTheDocument();
    expect(seenParts()).toContain('editor');
  });

  it('does not start by itself for an admin working in the account (ADR 0018)', async () => {
    const options: FakeApiOptions = { actingAdmin: { id: 'a', name: 'Admin', email: null } };
    const fake = new FakeApi(options);
    renderStudio(fake);
    await screen.findByRole('button', { name: t.open });
    await waitFor(() => expect(fake.calls.some((c) => c.path === '/me')).toBe(true));
    await act(() => new Promise((resolve) => setTimeout(resolve, 900)));
    expect(screen.queryByTestId('tour')).not.toBeInTheDocument();
  });
});
