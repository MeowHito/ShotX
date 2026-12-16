/**
 * A link as people read it: percent-escapes turned back into their characters, so a Thai slug
 * shows in Thai letters instead of `/%E0%B8%9E…`, the way the browser's address bar shows it. For
 * display only: copy and encode the URL itself, which every chat app turns into a link (a pasted
 * Thai URL is cut at the first Thai letter by some). A malformed escape: the URL as it is.
 */
export function readableUrl(url: string): string {
  try {
    return decodeURI(url);
  } catch {
    return url;
  }
}
