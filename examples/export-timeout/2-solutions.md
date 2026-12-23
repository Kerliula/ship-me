# Export of a big contact list never finishes

> The solver wrote this file in Part 2 of `/grill-me`, in a separate session.
> Real path in a project: `docs/solutions/export-timeout.md`
>
> There are no framework, library or database names in this file. You compare
> ideas, not tools.

Status: approved

## Source problem

`examples/export-timeout/1-grilling.md`

## How this was split

- **Sub-problem 1 — how the person gets the file.** This is the main problem.
- **Sub-problem 2 — what a second click does.** This matters only because the
  file takes time.
- **Sub-problem 3 — who can download the file, and for how long.** This is
  about the finished file, not about how the app makes it.

## Sub-problem 1 — How does a person get a file that takes a long time to make?

**Serves:** R1, R2, R6

### Option A — Wait longer

- How it works: the page waits for more time before it shows an error.
- Good at: it is almost no work.
- Costs: the person looks at a spinner for longer.
- Fails when: the account is bigger than the new limit.

**Rejected:** The biggest accounts still fail, and they are the ones with the
problem.

### Option B — Make it in the background and send an email

- How it works: the app saves the request and answers immediately. It makes the
  file in the background. Then it sends an email with a link.
- Good at: the person can close the page.
- Costs: it needs email to work. A person on the page sees no progress.
- Fails when: the export takes ten seconds. The person must still go to their
  email.

**Rejected:** The person on the page does not know what happens.

### Option C — Make it in the background, and the page asks for the state

- How it works: the app saves the request and answers immediately. It makes the
  file in the background. The page asks for the state every few seconds.
- Good at: it works the same for a short export and a long export. The saved
  state also shows a failure.
- Costs: the page sends more requests.
- Fails when: the person closes the page. They must come back to get the file.

### Option D — Send the file in parts

- How it works: the app sends each row as soon as it reads it.
- Good at: there is no wait and no saved file.
- Costs: the connection must stay open until the end.
- Fails when: the connection stops in the middle. The person gets an incomplete
  file that looks complete.

**Rejected:** It breaks the rule "a file that is ready is always complete".

**Recommended: Option C**
**Why:** It is the only option that serves R1 and R2 for every size and breaks no
rule. We can add the email from option B later without other changes.

## Sub-problem 2 — What happens when a person clicks two times?

**Serves:** R3

### Option A — Start another export

- How it works: each click makes a new export.
- Good at: it is the simplest option.
- Costs: it keeps the shared background workers busy.
- Fails when: a person clicks four times. People do this today.

**Rejected:** This is the problem that we have now.

### Option B — Refuse the second click

- How it works: if an export is in progress, the app shows an error.
- Good at: the rule is clear.
- Costs: the person gets an error for a normal action.
- Fails when: the person only wants to know if the file is ready.

**Rejected:** A second click is normal, so it must not be an error.

### Option C — Show the export that is in progress

- How it works: the app looks for an export in progress for this person and this
  list. If there is one, the app shows it. If there is none, the app saves a new
  one. The app does the check and the save in one step, so two clicks at the same
  moment cannot both save.
- Good at: two clicks give the same result as one click.
- Costs: the person cannot get newer data until the first export finishes.
- Fails when: the contacts change between the two clicks. The person can ask
  again later.

**Recommended: Option C**
**Why:** It serves R3 and keeps the shared workers free. The person never sees an
error for a normal action.

## Sub-problem 3 — Who can download the file, and for how long?

**Serves:** R4, R5

### Option A — Each person who has the link, always

- How it works: the link is the only check.
- Good at: it is easy to share.
- Costs: a lost link shows the full contact list to other people.
- Fails when: a person posts the link in a chat.

**Rejected:** It breaks R4.

### Option B — Only the person who asked, always

- How it works: on each download, the app checks who asks. It keeps all files.
- Good at: it serves R4.
- Costs: the app keeps more and more files.
- Fails when: many people export each day. The storage cost grows.

**Rejected:** The limits say that the app must not keep old files.

### Option C — Only the person who asked, for 24 hours

- How it works: on each download, the app checks who asks and how old the file
  is. If one check fails, the app refuses and says why.
- Good at: it serves R4 and R5, and the app does not keep old files.
- Costs: a person who comes back after a week must export again.
- Fails when: the export takes almost 24 hours. This does not happen at our
  sizes.

### Option D — Only the person who asked, one time

- How it works: the app deletes the file after the first download.
- Good at: the file exists for the shortest time.
- Costs: a download that stops in the middle uses the only chance.
- Fails when: the connection is slow, and the file is big.

**Rejected:** Big downloads often stop in the middle, and the person loses the
file.

**Recommended: Option C**
**Why:** It is the only option that serves R4 and R5 and respects the storage
limit.

## How the sub-problems fit together

A person clicks Export. If they have an export in progress for this list, the app
shows it. If not, the app saves a new request. The page answers immediately in
both cases. Then the page asks for the state every few seconds.

A background worker takes the request and writes the file. When the file is
complete, the worker sets the state to "ready". If something goes wrong, it sets
the state to "failed".

When the state is "ready", the page shows a download link. On each download, the
app checks who asks and how old the file is.

## Edge cases, checked against the combined solution

- Two clicks → the second click shows the first export. ✅
- No contacts → the file has only the header row. ✅
- The export stops in the middle → the state is "failed", with no download. ✅
- The link is older than 24 hours → the age check refuses. ✅
- Not logged in → there is no person to check, so the app refuses. ✅
- Another account → the person check refuses. ✅
- A colleague who shares the list → the person check refuses. ✅

## Rules that stay true

- **A person can never download an export that another person asked for** — the app
  checks the person on the download, not on the page.
- **A person never waits with no answer** — the first answer is immediate. Each
  later answer is a known state.
- **A "ready" file is always complete** — the worker sets "ready" only after it
  writes the last row.

## Changes after critique

### Round 1

- Two clicks at the same moment make two exports → Fixed: the check and the save are
  now one step.
- A colleague who shares the list → Decided by the developer: only the person who
  asked can download.

## Small choices

- The page asks for the state every few seconds. The exact number is easy to change.

## Open questions

- **Q1 — Shared list** 🟡
  - **Question:** Anna and Ben share a list. Anna exports it. Can Ben download the
    file?
  - **Choices:** A — No, only Anna / B — Yes, both
  - **I suggest:** A, because an export contains the full contact list.
  - **If the answer is different:** sub-problem 3 changes, about 15%.
  - → Decided: A, only Anna.
