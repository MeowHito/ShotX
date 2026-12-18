import { DRIVE_ROOT, DRIVE_ROUTES, SHARE_ROUTES, UPLOAD_ROUTES } from '@shotx/shared';
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FakeApi } from '../../../test/fake-api';
import { apiClientFor, renderWithProviders } from '../../../test/render';
import { th } from '@/messages/th';
import { NewCommands } from '../studio/new-commands';
import { StudioProvider } from '../studio/studio-context';
import { UploadPanel } from '../upload/upload-panel';
import { DriveBrowser } from './drive-browser';

function renderDrive(fake: FakeApi, folderRef: string = DRIVE_ROOT) {
  return renderWithProviders(
    <StudioProvider>
      <NewCommands />
      <DriveBrowser folderRef={folderRef} />
      <UploadPanel />
    </StudioProvider>,
    {
      api: apiClientFor(fake.fetch),
      upload: {
        options: {
          uploadPartBytes: fake.uploadPartBytes,
        },
      },
    },
  );
}

describe('DriveBrowser', () => {
  it('shows breadcrumbs from ancestors and the folder contents, folders first', async () => {
    const fake = new FakeApi();
    const event = fake.addFolder('งานวิ่ง 2569');
    const day = fake.addFolder('วันที่ 1', event.id);
    fake.addFolder('จุดเช็คอิน', day.id);
    fake.addFile('IMG_0001.jpg', day.id);
    fake.addFile('clip.mp4', day.id, {
      mime: 'video/mp4',
      mediaKind: 'video',
      status: 'processing',
      thumbUrl: undefined,
    });
    renderDrive(fake, day.id);

    const nav = await screen.findByRole('navigation', { name: th.drive.breadcrumbLabel });
    await waitFor(() =>
      expect(within(nav).getByText('วันที่ 1')).toHaveAttribute('aria-current', 'page'),
    );
    expect(within(nav).getByRole('link', { name: th.drive.root })).toHaveAttribute(
      'href',
      '/studio',
    );
    expect(within(nav).getByRole('link', { name: 'งานวิ่ง 2569' })).toHaveAttribute(
      'href',
      `/studio/folders/${event.id}`,
    );

    // ADR 0016: folders are events, in their own section above the files.
    const events = within(screen.getByRole('list', { name: th.event.events })).getAllByRole(
      'listitem',
    );
    expect(events.map((i) => within(i).getByTitle('จุดเช็คอิน').textContent)).toEqual([
      'จุดเช็คอิน',
    ]);
    const items = within(screen.getByRole('list', { name: 'วันที่ 1' })).getAllByRole('listitem');
    expect(items.map((i) => within(i).getByTitle(/./).textContent)).toEqual([
      'clip.mp4',
      'IMG_0001.jpg',
    ]);
    expect(screen.getByText(th.drive.fileStatus.processing)).toBeInTheDocument();
    const thumb = items[1]?.querySelector('img');
    expect(thumb?.getAttribute('src')).toMatch(/^https:\/\/photos\.example\.com\/media\//);
  });

  it('loads the next cursor page as the grid scrolls (infinite scroll)', async () => {
    const fake = new FakeApi({ pageSize: 4 });
    // Photos live in an event: the Events page lists events only (owner 2026-12-18).
    const gallery = fake.addFolder('Gallery');
    for (let i = 1; i <= 10; i++) fake.addFile(`IMG_${String(i).padStart(4, '0')}.jpg`, gallery.id);
    renderDrive(fake, gallery.id);
    await waitFor(() => expect(screen.getByText('IMG_0010.jpg')).toBeInTheDocument());
    const pages = fake.callsTo(DRIVE_ROUTES.listChildren);
    expect(pages.length).toBe(3);
    expect(pages[1]?.path).toBe(`/drive/folders/${gallery.id}/children`);
  });

  it('owner 2026-12-18: the Events page lists events only, never photos outside an event', async () => {
    const fake = new FakeApi();
    fake.addFolder('งานวิ่ง');
    fake.addFile('DSCF6102 #2.jpg');
    renderDrive(fake);
    expect(await screen.findByRole('list', { name: th.event.events })).toBeInTheDocument();
    expect(screen.queryByText('DSCF6102 #2.jpg')).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: th.event.files })).not.toBeInTheDocument();
  });

  it('shows an empty state', async () => {
    renderDrive(new FakeApi());
    expect(await screen.findByText(th.drive.empty)).toBeInTheDocument();
  });

  it('creates a folder and shows NAME_TAKEN in Thai', async () => {
    const user = userEvent.setup();
    const fake = new FakeApi();
    fake.addFolder('Day 1');
    renderDrive(fake);
    await screen.findByText('Day 1');

    await user.click(screen.getByRole('button', { name: th.drive.newFolder }));
    const dialog = await screen.findByRole('dialog', { name: th.createFolder.title });
    await user.type(within(dialog).getByLabelText(th.createFolder.nameLabel), 'day 1');
    await user.click(within(dialog).getByRole('button', { name: th.createFolder.submit }));
    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'มีอีเวนต์ชื่อ “day 1” อยู่แล้วที่นี่',
    );

    const input = within(dialog).getByLabelText(th.createFolder.nameLabel);
    await user.clear(input);
    await user.type(input, 'Day 2');
    await user.click(within(dialog).getByRole('button', { name: th.createFolder.submit }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(await screen.findByText('Day 2')).toBeInTheDocument();
    expect(fake.callsTo(DRIVE_ROUTES.createFolder).at(-1)?.body).toEqual({
      parentId: null,
      name: 'Day 2',
    });
    // The new event comes with its link (owner 2026-12-15); the failed name made none.
    await waitFor(() => expect(fake.callsTo(SHARE_ROUTES.create)).toHaveLength(1));
    expect(fake.callsTo(SHARE_ROUTES.create)[0]?.body).toMatchObject({
      target: { type: 'folder' },
      mode: 'gallery',
      allowDownload: true,
      downloadSize: 'web',
      password: null,
      expiresAt: null,
      designId: null,
    });
  });

  it('ADR 0024: the Events overview shows published events and the numbers of the period', async () => {
    const user = userEvent.setup();
    const fake = new FakeApi({ downloads: 42 });
    fake.addFolder('Run');
    fake.addFile('a.jpg');
    fake.addFile('b.jpg');
    renderDrive(fake);
    const overview = await screen.findByRole('region', { name: th.driveStats.title });
    expect(within(overview).getByText(th.driveStats.events.total)).toBeInTheDocument();
    expect(await within(overview).findByText('รวมทั้งหมด 42 รูป')).toBeInTheDocument();
    // The daily numbers are in a table for screen readers: 30 days by default.
    expect(within(overview).getAllByRole('row')).toHaveLength(31);
    await user.click(within(overview).getByRole('radio', { name: '7 วัน' }));
    await waitFor(() => expect(within(overview).getAllByRole('row')).toHaveLength(8));
  });

  it('ADR 0023: renames a file from its name without the extension, validated on the client', async () => {
    const user = userEvent.setup();
    const fake = new FakeApi();
    // Photos live in an event: the Events page lists events only (owner 2026-12-18).
    const gallery = fake.addFolder('Gallery');
    fake.addFile('IMG_0001.jpg', gallery.id);
    renderDrive(fake, gallery.id);
    await user.click(
      await screen.findByRole('button', {
        name: th.drive.itemActions.replace('{name}', 'IMG_0001.jpg'),
      }),
    );
    await user.click(await screen.findByRole('menuitem', { name: th.drive.rename }));
    const dialog = await screen.findByRole('dialog', { name: th.renameFiles.titleOne });
    const input = within(dialog).getByLabelText(th.renameFiles.label);
    // The extension is kept for the photographer, so it can't change the file's type.
    expect(input).toHaveValue('IMG_0001');

    await user.clear(input);
    await user.type(input, 'a/b');
    await user.click(within(dialog).getByRole('button', { name: th.renameFiles.submit }));
    expect(within(dialog).getByRole('alert')).toHaveTextContent(th.renameFiles.invalid);
    expect(fake.callsTo(DRIVE_ROUTES.updateFile)).toHaveLength(0);

    await user.clear(input);
    await user.type(input, 'ปก');
    expect(within(dialog).getByText('ปก.jpg')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: th.renameFiles.submit }));
    expect(await screen.findByTitle('ปก.jpg')).toBeInTheDocument();
  });

  it('multi-selects items and moves them to the trash in one request', async () => {
    const user = userEvent.setup();
    const fake = new FakeApi();
    // Photos live in an event: the Events page lists events only (owner 2026-12-18).
    const gallery = fake.addFolder('Gallery');
    const a = fake.addFile('a.jpg', gallery.id);
    const b = fake.addFile('b.jpg', gallery.id);
    fake.addFile('c.jpg', gallery.id);
    renderDrive(fake, gallery.id);
    await user.click(await screen.findByRole('checkbox', { name: 'เลือก a.jpg' }));
    await user.click(screen.getByRole('checkbox', { name: 'เลือก b.jpg' }));
    expect(screen.getByText('เลือกแล้ว 2 รายการ')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: th.drive.moveToTrash }));
    expect(await screen.findByText('ย้าย 2 รายการไปถังขยะแล้ว')).toBeInTheDocument();
    expect(fake.callsTo(DRIVE_ROUTES.trashItems)).toHaveLength(1);
    expect(fake.callsTo(DRIVE_ROUTES.trashItems)[0]?.body).toEqual({
      items: [
        { kind: 'file', id: a.id },
        { kind: 'file', id: b.id },
      ],
    });
    await waitFor(() => expect(screen.queryByText('a.jpg')).not.toBeInTheDocument());
    expect(screen.getByText('c.jpg')).toBeInTheDocument();
  });

  it('moves items with the folder picker and blocks moving a folder into itself', async () => {
    const user = userEvent.setup();
    const fake = new FakeApi();
    // Photos live in an event: the Events page lists events only (owner 2026-12-18).
    const gallery = fake.addFolder('Gallery');
    const archive = fake.addFolder('Archive', gallery.id);
    const event = fake.addFolder('Event', gallery.id);
    const file = fake.addFile('a.jpg', gallery.id);
    renderDrive(fake, gallery.id);

    await user.click(await screen.findByRole('checkbox', { name: 'เลือก Event' }));
    await user.click(screen.getByRole('checkbox', { name: 'เลือก a.jpg' }));
    await user.click(screen.getByRole('button', { name: th.drive.move }));
    const dialog = await screen.findByRole('dialog', { name: 'ย้าย 2 รายการไปที่' });
    await user.click(await within(dialog).findByRole('button', { name: 'เปิดอีเวนต์ Gallery' }));

    // The folder being moved can't be opened; moving to where they are now is disabled.
    expect(await within(dialog).findByRole('button', { name: 'เปิดอีเวนต์ Event' })).toBeDisabled();
    expect(within(dialog).getByRole('button', { name: th.move.here })).toBeDisabled();

    await user.click(within(dialog).getByRole('button', { name: 'เปิดอีเวนต์ Archive' }));
    expect(await within(dialog).findByText(th.move.noSubfolders)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: th.move.here }));

    expect(await screen.findByText('ย้าย 2 รายการแล้ว')).toBeInTheDocument();
    expect(fake.callsTo(DRIVE_ROUTES.updateFolder)[0]?.body).toEqual({ parentId: archive.id });
    expect(fake.callsTo(DRIVE_ROUTES.updateFile)[0]?.body).toEqual({ folderId: archive.id });
    expect(fake.folders.get(event.id)?.parentId).toBe(archive.id);
    expect(fake.files.get(file.id)?.folderId).toBe(archive.id);
  });

  it('shows why uploads are blocked and disables upload', async () => {
    const fake = new FakeApi({ uploadsBlockedBy: 'SUBSCRIPTION_INACTIVE' });
    renderDrive(fake);
    expect(await screen.findByText(th.usage.blocked.SUBSCRIPTION_INACTIVE)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: th.drive.uploadFiles })).toBeDisabled();
  });

  it('uploads picked files, rejecting HEIC with the hint, and refreshes the folder', async () => {
    // Desktop pickers can still return HEIC despite `accept`; don't let user-event filter it.
    const user = userEvent.setup({ applyAccept: false });
    const fake = new FakeApi();
    const folder = fake.addFolder('Event');
    renderDrive(fake, folder.id);
    await screen.findByText(th.drive.empty);

    const input = screen.getByTestId('upload-files-input');
    await user.upload(input, [
      new File([new Uint8Array(1000)], 'IMG_0001.jpg', { type: 'image/jpeg' }),
      new File([new Uint8Array(10)], 'IMG_0002.HEIC', { type: 'image/heic' }),
    ]);

    const panel = await screen.findByRole('region', { name: th.upload.title });
    expect(await within(panel).findByText(th.errors.hints.heic)).toBeInTheDocument();
    await waitFor(() =>
      expect(within(panel).getByText(th.upload.status.complete)).toBeInTheDocument(),
    );
    expect(fake.callsTo(UPLOAD_ROUTES.init)).toHaveLength(1);
    expect(fake.callsTo(UPLOAD_ROUTES.init)[0]?.body).toMatchObject({ folderId: folder.id });
    expect(await screen.findByText('IMG_0001.jpg', { selector: 'p' })).toBeInTheDocument();
  });

  it('2026-12-17: the upload button on the Events page asks for the event, then opens the picker', async () => {
    const user = userEvent.setup();
    const fake = new FakeApi();
    fake.addFolder('Day 1');
    const second = fake.addFolder('Day 2');
    renderDrive(fake);
    await screen.findByText('Day 2');
    const input = screen.getByTestId('upload-files-input');
    const click = vi.spyOn(input, 'click').mockImplementation(() => undefined);

    await user.click(screen.getByRole('button', { name: th.drive.uploadFiles }));
    const dialog = await screen.findByRole('dialog', { name: th.upload.chooseEventTitle });
    expect(click).not.toHaveBeenCalled();
    const confirm = within(dialog).getByRole('button', { name: th.upload.chooseEventPick });
    expect(confirm).toBeDisabled();
    await user.click(await within(dialog).findByRole('button', { name: 'Day 2' }));
    await user.click(confirm);
    expect(click).toHaveBeenCalledTimes(1);
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());

    await user.upload(input, new File([new Uint8Array(10)], 'a.jpg', { type: 'image/jpeg' }));
    await waitFor(() => expect(fake.callsTo(UPLOAD_ROUTES.init)).toHaveLength(1));
    expect(fake.callsTo(UPLOAD_ROUTES.init)[0]?.body).toMatchObject({ folderId: second.id });
  });

  it('2026-12-17: files dropped on the Events page wait for an event; cancelling uploads nothing', async () => {
    const user = userEvent.setup();
    const fake = new FakeApi();
    const only = fake.addFolder('Event');
    renderDrive(fake);
    const target = await screen.findByText('Event');
    const drop = () =>
      fireEvent.drop(target, {
        dataTransfer: {
          types: ['Files'],
          items: [],
          files: [new File([new Uint8Array(10)], 'a.jpg', { type: 'image/jpeg' })],
        },
      });
    const title = th.upload.chooseEventFiles.replace('{count, number}', '1');

    drop();
    let dialog = await screen.findByRole('dialog', { name: title });
    await user.click(within(dialog).getByRole('button', { name: th.common.cancel }));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(fake.callsTo(UPLOAD_ROUTES.init)).toHaveLength(0);

    drop();
    dialog = await screen.findByRole('dialog', { name: title });
    // The only event is already chosen.
    const confirm = within(dialog).getByRole('button', { name: th.upload.chooseEventConfirm });
    await waitFor(() => expect(confirm).toBeEnabled());
    await user.click(confirm);
    await waitFor(() => expect(fake.callsTo(UPLOAD_ROUTES.init)).toHaveLength(1));
    expect(fake.callsTo(UPLOAD_ROUTES.init)[0]?.body).toMatchObject({ folderId: only.id });
  });

  it('shows the quota error from the API on the upload', async () => {
    const user = userEvent.setup();
    const fake = new FakeApi({ quotaBytes: 2000, usedBytes: 1500 });
    renderDrive(fake, fake.addFolder('Event').id);
    await screen.findByText(th.drive.empty);
    await act(() =>
      user.upload(screen.getByTestId('upload-files-input'), [
        new File([new Uint8Array(1000)], 'a.jpg', { type: 'image/jpeg' }),
      ]),
    );
    const panel = await screen.findByRole('region', { name: th.upload.title });
    expect(await within(panel).findByRole('alert')).toHaveTextContent(
      'พื้นที่ไม่พอ ไฟล์นี้ต้องใช้ 1,000 B แต่เหลือ 500 B',
    );
  });
});
