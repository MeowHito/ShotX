/** The modifier keys of a click that selects (a mouse event, or none for a plain toggle). */
export interface SelectKeys {
  shiftKey: boolean;
  metaKey: boolean;
  ctrlKey: boolean;
}

/**
 * The selection after a click on `id`, in a list shown in the order `ids` (owner 2026-12-16):
 * with Shift, every item from the anchor (the item clicked last) to `id` is added, and what was
 * already selected stays; any other click (plain, ⌘ or Ctrl) toggles `id` alone. The clicked item
 * becomes the anchor. No anchor, or an anchor that left the list: Shift adds just `id`.
 */
export function clickSelect(
  ids: readonly string[],
  selected: ReadonlySet<string>,
  anchor: string | null,
  id: string,
  range: boolean,
): { selected: Set<string>; anchor: string } {
  const next = new Set(selected);
  const to = ids.indexOf(id);
  const from = anchor === null ? -1 : ids.indexOf(anchor);
  if (range && to >= 0) {
    const [lo, hi] = from < 0 ? [to, to] : [Math.min(from, to), Math.max(from, to)];
    for (const each of ids.slice(lo, hi + 1)) next.add(each);
  } else if (next.has(id)) {
    next.delete(id);
  } else {
    next.add(id);
  }
  return { selected: next, anchor: id };
}

/** Shift+mousedown would highlight the text between the two clicks: keep it from starting. */
export function keepShiftClickFromSelectingText(event: { shiftKey: boolean; preventDefault(): void }) {
  if (event.shiftKey) event.preventDefault();
}
