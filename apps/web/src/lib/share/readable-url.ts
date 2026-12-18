/**
 * A link as people read it: percent-escapes turned back into their characters, so a Thai slug
 * shows in Thai letters instead of `/%E0%B8%9E…`, the way the browser's address bar shows it.
 * Owner 2026-12-18: copied links are readable too, so a pasted link shows the event's name.
 * A malformed escape: the URL as it is.
 */
export function readableUrl(url: string): string {
  try {
    return decodeURI(url);
  } catch {
    return url;
  }
}
