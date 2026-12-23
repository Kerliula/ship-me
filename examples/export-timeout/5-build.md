# Commit plan — export-timeout

> `/build-me` wrote this file. The developer approved the plan before any code
> existed. Real path in a project: `docs/build/export-timeout.md`
>
> `/build-me` fills in `Status:`, `Touches:` and `Unplanned:` after it builds each
> commit. After each commit it also shows a report, like
> [this one for commit 2](5-build-commit-2.md).

Status: approved

Solution: `examples/export-timeout/2-solutions.md`
Problem:  `examples/export-timeout/1-grilling.md`
Map:      `examples/export-timeout/map/export-timeout.json`

![Map of the change](map/export-timeout.svg)

## Commit 1 — Save an export request and its state

- **Status:** approved
- **From:** sub-problem 1 of the solution
- **Builds:** Option C of sub-problem 1 — this commit makes the saved state
- **Serves:** R1, R6
- **Handles:** B2
- **On the map:** "Click Export", "Save the request"
- **Why we need it:** All other parts need a saved request with a state. Without it, the
  page cannot answer immediately.
- **Touches:** `database/migrations/2024_05_01_000000_create_export_requests_table.php`,
  `app/Models/ExportRequest.php`, `app/Http/Controllers/ContactExportController.php`
- **Done when:** A click on Export saves a request in the state `requested`. The page
  answers immediately with its number.
- **Unplanned:**
  - The first state has the name `requested`, not `queued`. Nothing is in a queue until
    commit 2 exists.

## Commit 2 — Make the file in the background

- **Status:** approved
- **From:** sub-problem 1 of the solution
- **Builds:** Option C of sub-problem 1 — the background work
- **Serves:** R2, R6
- **Handles:** B1, B3, B4, B6
- **On the map:** "Make the file", "File is ready", "Export failed"
- **Why we need it:** This part makes the file. Without it, the app saves a request and
  then does nothing.
- **Touches:** `app/Jobs/BuildContactExport.php`, `app/Models/ExportRequest.php`,
  `config/filesystems.php`
- **Done when:** The state goes `requested → building → ready`, and the file is complete.
  If the job fails, the state is `failed`, and the app saves the reason.
- **Unplanned:**
  - The app saves the reason for a failure as text, not as a code. No other part of the
    app reads it.

## Commit 3 — Let the page ask for the state

- **Status:** approved
- **From:** sub-problem 1 of the solution
- **Builds:** Option C of sub-problem 1 — the page asks for the state
- **Serves:** R1
- **Handles:** none
- **On the map:** "Show the state", "Download link"
- **Why we need it:** The person got a fast answer, but they do not know when the file is
  ready. This commit tells them.
- **Touches:** `app/Http/Controllers/ContactExportController.php`, `routes/web.php`,
  `resources/js/contacts/export-status.js`
- **Done when:** The page shows building, ready or failed. It shows a download link only
  for ready.
- **Unplanned:**
  - The page asks every 3 seconds. The solution said "every few seconds".

## Commit 4 — Show the export in progress instead of a second one

- **Status:** approved
- **From:** sub-problem 2 of the solution
- **Builds:** Option C of sub-problem 2 — show the export that is in progress
- **Serves:** R3
- **Handles:** B5
- **On the map:** "Second click"
- **Why we need it:** The page now answers immediately, so people can click more often.
  Without this commit, each click starts another export.
- **Touches:** `app/Http/Controllers/ContactExportController.php`
- **Done when:** A second click returns the number of the first export. The app does not
  start a new job.
- **Unplanned:** none

## Commit 5 — Only the right person can download, for 24 hours

- **Status:** approved
- **From:** sub-problem 3 of the solution
- **Builds:** Option C of sub-problem 3 — check the person and the age
- **Serves:** R4, R5
- **Handles:** B7, B8
- **On the map:** "Check the person", "Refused", "Delete old files"
- **Why we need it:** An export is a full contact list. Without this commit, each person
  with the link can download it at any time.
- **Touches:** `app/Http/Controllers/ContactExportDownloadController.php`,
  `app/Policies/ExportRequestPolicy.php`, `app/Console/Commands/PurgeExpiredExports.php`,
  `routes/console.php`
- **Done when:** The app refuses a download by another person. It refuses a download after
  24 hours and says why. It deletes old files.
- **Unplanned:**
  - The 24-hour check is on the list of exports on the contacts page. The page does not
    show old exports. The download itself checks only the person.
  - The app deletes old files one time each night. The solution did not give a time.

## Fix 1 — Check the age on the download

- **Status:** approved
- **From:** "The app does not check R5 on the download", request 8 in
  [6-verification.md](6-verification.md)
- **Serves:** R5
- **Handles:** B7
- **On the map:** "Check the person"
- **Why we need it:** A person with an old link can still download the file.
- **Touches:** `app/Policies/ExportRequestPolicy.php`
- **Done when:** Request 8 gets a refusal that says that the file expired.
- **Unplanned:** none

---

> Look at the first item under `Unplanned:` in commit 5. Nobody approved that decision.
> `/build-me` made it while it wrote the code, and the page looked correct. It is the same
> problem that `/verify-me` found later. This is why `/build-me` writes these decisions
> down.
