import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { FakeApi } from '../../../test/fake-api';
import { apiClientFor, renderWithProviders } from '../../../test/render';
import { th } from '@/messages/th';
import { MoveDialog } from './move-dialog';

describe('MoveDialog flat (folder sync destination)', () => {
  it('lists the events, a click selects one and the button uses it', async () => {
    const user = userEvent.setup();
    const fake = new FakeApi();
    fake.addFolder('Run');
    const trail = fake.addFolder('Trail');
    const onMove = vi.fn(() => Promise.resolve());
    const onOpenChange = vi.fn();
    renderWithProviders(
      <MoveDialog
        open
        flat
        onOpenChange={onOpenChange}
        items={[]}
        title={th.folderSync.setup.destinationTitle}
        confirmLabel={th.folderSync.setup.destinationConfirm}
        onMove={onMove}
      />,
      { api: apiClientFor(fake.fetch) },
    );
    const dialog = await screen.findByRole('dialog', {
      name: th.folderSync.setup.destinationTitle,
    });
    const use = within(dialog).getByRole('button', {
      name: th.folderSync.setup.destinationConfirm,
    });
    expect(use).toBeDisabled();

    const row = await within(dialog).findByRole('button', { name: 'Trail' });
    await user.click(row);
    expect(row).toHaveAttribute('aria-pressed', 'true');
    // Choosing doesn't open the event: the list stays the events.
    expect(within(dialog).getByRole('button', { name: 'Run' })).toBeInTheDocument();

    await user.click(use);
    await waitFor(() => expect(onMove).toHaveBeenCalledWith(trail.id, 'Trail'));
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
