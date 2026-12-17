# ADR 0035: Guided tours in the studio; admin upload counts of everything, by event

- Status: Accepted (owner, 2026-12-17)
- Date: 2026-12-17
- Amends: ADR 0014 (folder sync's destination)

## Context

A photographer uploaded thousands of photos outside any event. Photos there are on no share page
and are never indexed for face search, so their customers couldn't find them. Uploads now ask for
the event first (2026-12-17), but the owner also wants photographers shown how the studio works,
button by button, in plain words, with that rule stressed.

On the admin users page the uploads column counted only the last 24 hours, so "ready" went down as
photos got older and looked like a loss.

## Decision

1. Each studio page has a tour: the page dims, the real button is lit, and a white card beside it
   says what it does and when to press it. "Next" or a tap on an empty area goes on, "Skip" or
   Escape ends it. Choosing the event before uploading is marked "important".
2. A tour plays by itself the first time a page is opened on a browser (`snap.tour.seen` in
   localStorage, per part, so the event card is explained when the first event exists). Finished
   and skipped both count as seen. "How to use" in the top bar plays it again. An admin acting in
   an account (ADR 0018) only gets it from that button.
3. Steps are data (`lib/tour/tours`) pointing at `data-tour` attributes; a step whose element isn't
   on the screen is left out, so one list serves phones and computers. Texts are in
   `messages/tour` in every language. No tour library: the overlay is a Radix modal dialog, which
   also works over the event editor.
4. Folder sync has no default destination: an event must be chosen before it starts. Syncs set up
   before keep theirs.
5. `adminUser.uploads` counts every file not in the trash, of any age. `GET /admin/users/:id/events`
   gives the same counts per event (subfolders included) and for files outside events; the users
   page loads it when the arrow in the uploads column is opened. Read-only, so not audited.

## Consequences

- A new button needs a step and a `data-tour` attribute to be explained.
- Seen tours are per browser: another device plays them once more.
