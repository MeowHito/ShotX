# ADR 0036: Photographers see how every upload went

- Status: Accepted (owner, 2026-12-17)
- Date: 2026-12-17
- Amends: ADR 0023 (Recent), ADR 0035 (admin upload counts)

## Context

Ten photos of one photographer never finished uploading: the connection dropped or the page was
closed. Nobody could see which. The admin page said "uploading 10" with a spinner a day later, so
it looked stuck. The same photographer's Recent page began with photos that were outside every
event, so its order didn't match the share page and it looked as if the share page was wrong.

## Decision

1. `GET /drive/uploads` counts the photographer's files: ready, processing, uploading, unfinished
   and failed, and lists the unfinished and failed ones (newest 200) with their event and whether
   the same photo (same size and camera name) arrived another time.
2. An upload is unfinished when a photo has been `uploading` longer than
   `UPLOAD_STALLED_AFTER_SECONDS` (1 hour), or any file past its upload session. Nothing is stored:
   it is read from the row, and the nightly reconciliation still deletes it after the session.
   Admins see "didn't finish" apart from "uploading".
3. The Recent page shows the three numbers (uploaded, in progress, not uploaded), the list of files
   to send again, a choice of event, and each photo's event. One event is listed in the order of its
   share page. Photos outside every event are pointed out.
4. The upload box shows how many arrived, are on their way and failed, failed ones first, with
   "retry all". Closing the page while files are uploading asks first.

## Consequences

- Files still waiting in the browser when the page closes are unknown to the server: only the
  question in 4 protects them.
- The list of unfinished photos empties when the nightly reconciliation removes the rows.
