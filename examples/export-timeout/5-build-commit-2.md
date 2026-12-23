# The report after commit 2

> `/build-me` shows this in the chat after each commit. Then it stops and waits for the
> developer. The app code is not in this repository, so the paths here are examples.

### Commit 2 of 5 — Make the file in the background

![Map after commit 2](map/export-timeout-commit-2.svg)

**On the map:** this commit built "Make the file", "File is ready" and "Export failed".

**Before:** Anna clicks Export. The app saves her request. Then nothing happens.
**Now:** The app makes the file in about 96 seconds. If it stops, the state is "failed".
Anna sees this only after commit 3.
**Why:** R2 — Anna can download the complete file. R6 — Anna sees when the export fails.

**Read this first** — 2 places, 41 of 230 changed lines

1. 🔴 `app/Jobs/BuildContactExport.php:31-52` — it sets the state to "ready". Check that
   this happens only after the last contact. If not, Anna gets half a file.
2. 🟡 `app/Jobs/BuildContactExport.php:60-78` — it handles an export that stops. Check that
   no incomplete file stays.

**You can skip**

- `app/Models/ExportRequest.php` — three new names for the states.
- `config/filesystems.php` — one new setting: the folder for the files.

**I decided this without you**

- The app saves the reason for a failure as text, not as a code. No other part of the app
  reads it.

**Checked:** 50,000 contacts → 50,001 lines (B4). No contacts → only the header (B3). A name
with a comma → correct in the file (B1). All 14 existing tests pass.
**Not checked:** a stop in the middle of the file (B6). `/verify-me` will try it.

**One question:** The export stops after 30,000 contacts. What does Anna get?

Commit message: `Make the contact export in the background`

Do you approve this commit?
