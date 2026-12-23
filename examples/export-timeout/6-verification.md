# Contact export runs in the background

> `/verify-me` wrote this file. It used the running app, not the code. Real path in a
> project: `docs/verification/export-timeout.md`
>
> Run 1 found a real problem with R5. `/verify-me` reported it and stopped. `/build-me`
> fixed it, and run 2 checked it again.

Status: clean
Checked: commits 1, 2, 3, 4, 5, F1

## Problems found

- **An old link still gives the file** (R5, request 8). Must be: the app refuses after 24
  hours. Is: the export was 26 hours old, and Anna got the full file. The contacts page
  does not show old exports, so the page looks right. → Fixed in run 2 (request 13)

## Not tried

none

## Questions for the developer

none

## Requirements

After run 1, `/verify-me` showed this picture. R5 did not work:

![Every rule after run 1](rules/export-timeout-run-1.svg)

After run 2, [all the rules work](rules/export-timeout.svg).

| Requirement | Requests | Result |
|---|---|---|
| R1 — the page answers immediately | 1, 9 | ✅ |
| R2 — the file is complete | 3, 4, 11, 14 | ✅ |
| R3 — a second click does not start another export | 5 | ✅ |
| R4 — only the person who asked can download | 6, 7 | ✅ |
| R5 — no download after 24 hours | 13, 14 | ✅ (❌ in run 1) |
| R6 — the page shows a failure | 10 | ✅ |

## What can break it

| Case | Requests | Result |
|---|---|---|
| B1 — special characters | 11 | ✅ |
| B2 — unknown export | 12 | ✅ |
| B3 — no contacts | 9 | ✅ |
| B4 — very big list | 1, 4 | ✅ |
| B5 — two clicks at the same moment | 5 | ✅ |
| B6 — stop in the middle | 10 | ✅ |
| B7 — old link | 13 | ✅ (❌ in run 1) |
| B8 — shared list | 6 | ✅ |

## Old features that use the same data

| Feature | Request | Result |
|---|---|---|
| Invoice emails use the same background workers | 15 | ✅ |

## Requests

### 1. Does the page answer immediately for a big list? — POST /api/contacts/exports
Sent: Anna, 50,000 contacts
Must be: an answer in less than 1 second, and one saved request
Response: 202 in 340 ms, `{"id":"exp_8f21","state":"requested"}`
After: one new row, state `requested`
Result: ✅ — R1, B4

### 2. What does the page say during the work? — GET /api/contacts/exports/exp_8f21
Sent: Anna
Must be: the export is in progress, with no download link
Response: 200, `{"state":"building","download_url":null}`
After: the page in the browser shows "We are making your file"
Result: ✅ — R1

### 3. Does the export finish? — GET /api/contacts/exports/exp_8f21
Sent: Anna, after 96 seconds
Must be: the state is ready, with a download link
Response: 200, `{"state":"ready","download_url":"/exports/exp_8f21/download"}`
After: the page shows the button "Download"
Result: ✅ — R2

### 4. Is the file complete? — GET /exports/exp_8f21/download
Sent: Anna clicks "Download" in the browser
Must be: 50,000 rows and a header
Response: 200, `text/csv`, 8.4 MB
After: 50,001 lines. Each contact is there one time
Result: ✅ — R2, B4

### 5. Two clicks at the same moment — POST /api/contacts/exports (2 in parallel, 10 times)
Sent: Anna, two times
Must be: one export
Response: 202 and 202, with the same number each time
After: one row and one file, 10 times out of 10
Result: ✅ — R3, B5

### 6. Can another person download the file? — GET /exports/exp_8f21/download
Sent: Tom from another account, then Ben who shares the list
Must be: the app refuses both. The same link works for Anna (request 4)
Response: 403 and 403, "This export belongs to another person."
After: no file
Result: ✅ — R4, B8

### 7. Can a person download with no login? — GET /exports/exp_8f21/download
Sent: nobody logged in. Also the file's own address in the storage
Must be: the app refuses both
Response: 401 and 403
After: no file
Result: ✅ — R4

### 8. Does an old link still work? — GET /exports/exp_1b93/download
Sent: Anna, an export that is 26 hours old
Must be: the app refuses, and says why
Response: 200, `text/csv`, 8.4 MB
After: Anna has the full file
Result: ❌ — R5, B7: the download does not check the age

### 9. A list with no contacts — POST, then GET
Sent: Eva, 0 contacts
Must be: a file with only the header
Response: 202, then ready after 1 second
After: 1 line, the header
Result: ✅ — R2, B3

### 10. The export stops in the middle — POST, with a disk that is full after 20 MB
Sent: Anna
Must be: the page says that it failed, and there is no file
Response: 202, then `{"state":"failed"}`
After: the page shows "The export failed". The incomplete file is gone. A new export works
Result: ✅ — R6, B6

### 11. Names with special characters — GET download
Sent: 3 contacts: `Smith, Jr.`, `say "hi"`, and a name with a new line
Must be: 3 rows with the same names
Response: 200
After: 3 rows. Each name is the same as in the app
Result: ✅ — R2, B1

### 12. An export that does not exist — GET /exports/exp_0000/download
Sent: Anna
Must be: the app refuses
Response: 404
After: nothing changed
Result: ✅ — B2

## Run 2 — after Fix 1

### 13. Does an old link still work? — GET /exports/exp_4e07/download
Sent: Anna, a new export with its time set to 26 hours ago
Must be: the app refuses, and says why
Response: 410, "This export expired. Please make a new one."
After: no file
Result: ✅ — R5, B7

### 14. Does a new link still work? — GET /exports/exp_d5e8/download
Sent: Anna, exports that are 2 minutes, and 23 hours 59 minutes old
Must be: she gets the file
Response: 200 and 200
After: 50,001 lines, two times
Result: ✅ — R2, R5

### 15. Do invoice emails wait for a big export? — POST an export, then send an invoice
Sent: Anna starts an export of 50,000 contacts. Tom sends an invoice 5 seconds later
Must be: the invoice email does not wait for the export
Response: 202 and 200
After: the test mailbox has 1 invoice email after 3 seconds
Result: ✅ — the limit "an export must not block billing and email"

## Test data

- **Created:** four accounts with the tag `qa-export-run`: Anna has 50,000 contacts, Tom has
  12, Eva has none, and Ben shares the list of Anna.
- **To remove:** `php artisan qa:remove --tag=qa-export-run`

## Tests still needed

- An export 23 hours 59 minutes old → the file. 24 hours and 1 minute → refused (protects R5) — unit
- An export that is exactly 24 hours old → the file (protects R5) — unit
- A name with a comma, a quote or a new line → the same name in the file (protects R2) — unit
- Ask for an export → 202, and the state is `requested` (protects R1) — feature
- The job runs → the file has one row for each contact (protects R2) — feature
- Ask two times → one export (protects R3) — feature
- Another person, a colleague who shares the list, or no login → refused (protects R4) — feature
- The job fails in the middle → `failed`, and no file (protects R6) — feature
