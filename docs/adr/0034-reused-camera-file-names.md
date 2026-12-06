# ADR 0034: Reused camera file names upload as `name #2`; share pages sort by upload time

- Status: Accepted (owner, 2026-12-06)
- Date: 2026-12-06
- Amends: ADR 0014 (folder sync), ADR 0018 (newest first)

## Context

At an event the photographers' cameras started their file numbers over (or a second camera used
the same numbering), so new photos arrived with names already in the event folder. Folder sync
uploaded with `onNameConflict: 'fail'` and read NAME_TAKEN as "already synced": those new photos
were never uploaded. The owner wants them uploaded with `#2` in the name.

The same day a camera whose clock was set two years ahead (EXIF 2028-12-06) kept its photos above
every newer upload on the share page, which sorted by `coalesce(taken_at, created_at)`.

## Decision

1. `POST /uploads/init` gets `onNameConflict: 'skipSame'` and an optional `sourceSha256` (lowercase
   hex SHA-256 of the photographer's own file, before the browser changes it with a watermark),
   stored as `files.source_sha256` (migration 0024). With `skipSame` a taken name answers
   NAME_TAKEN only when the folder already has this photo: a live file there with the same
   `source_sha256`, or, when the file holding the name has no source hash (uploaded before this
   change or by hand), the same size. Otherwise the upload is a new photo and is renamed. The
   check runs before a multipart upload is opened.
2. Folder sync hashes each file before its watermark and uploads with `skipSame`. A file on disk
   that changes after its upload goes up again (as `#2`), so a post-processor that rewrites a
   file after `settleMs` produces a second copy; `settleMs` stays the guard for that.
3. Uploads number taken names `stem #2.ext`, `stem #3.ext`, … (`rename` and `skipSame`). Copies,
   restores from trash and folders keep `(2)`.
4. Share items (and the event screen) are ordered by upload time, `(created_at, id)` descending.
   The camera's clock no longer decides the order. Cursors issued before the change may skip or
   repeat a few items once.

## Consequences

- A photo already in a folder is never synced twice, from any browser, even under its `#2` name.
- Two identical files with different names in one folder: the second one is skipped when its
  name is also taken (it is the same photo).
- A batch uploaded after the event shows in upload order (newest upload first), not shot order.
