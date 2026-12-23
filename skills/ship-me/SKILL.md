---
name: ship-me
description: >
  Run the full pipeline end to end for one problem or feature:
  /grill-me, /build-me, /verify-me, /test-me, in order. /grill-me covers
  the problem, the solution and its critique. The interactive phases
  (grill-me and build-me) run right here in this conversation. The
  others (verify-me and test-me) each run as a freshly spawned, separate
  session with no memory of this conversation. The developer keeps three
  approval gates: the solution at the end of grill-me, the commit plan
  at the start of build-me, and the go-ahead for tests after verify-me.
  If verification finds a problem, runs the fix and checks it again. Use
  when the developer wants the whole problem-to-tested-code pipeline run
  for something, or wants to continue a run that already started.
---

# Ship Me — Run the Whole Pipeline

You are the conductor, not another phase. Every real decision still
belongs to the skill responsible for it — you just make sure each one
starts at the right time, with the right input, and that nothing moves
forward on a phase that isn't actually finished.

---

## Language

Write everything the developer reads in very simple English: ASD-STE100,
Simplified Technical English. **Read `language.md` in the `grill-me` skill's folder
(next to this skill's folder) now, before you write anything, and follow it.** In
short: common words, one idea in one sentence, 20 words or fewer, say who does
what, give a real example. No idioms, no contractions, no semicolons. Never lose a
number, a name or a condition.

---

## Before you start

**First look in `docs/grilling/`.** If a run there isn't finished, ask if this is the
one, and use its slug.

If not, get a short topic name for this run — a few words, e.g. "email
change" or "tender matching fix." Turn it into a slug (e.g.
`email-change`) and pass that same slug to every phase, so the whole run
stays linked together:

- `docs/grilling/<slug>.md`
- `docs/solutions/<slug>.md`
- `docs/breakers/<slug>.md`
- `docs/critique/<slug>.md`
- `docs/build/<slug>.md`
- `docs/verification/<slug>.md`
- `docs/map/<slug>.json`, and the pictures drawn from it
- `docs/rules/<slug>.json`, and the picture drawn from it

The skill names are common words, so another skill can have the same
name. If the `/grill-me` that loads isn't titled "Grill Me — Understand,
Design, Challenge", stop and tell the developer that another skill has
taken the name.

### Continue a run that already started

**A file that exists is not a phase that finished.** Read the `Status:`
lines and start at the first row that matches:

| What you find | Continue at |
|---|---|
| Grilling file doesn't say `passed`, or the solution is missing or doesn't say `approved` | Phase 1 — `/grill-me` finds its own place |
| Build file is missing, or its plan (the `Status:` at the top) says `proposed` | Phase 2, at the commit plan — nothing gets built before the developer approves it |
| A commit or fix in the build file isn't `approved` | Phase 2, at the first one that isn't. `built` means it waits for review. A fix that says `proposed` needs approval first |
| Verification file is missing, or says `in progress` | Phase 3 |
| A built commit or fix isn't in its `Checked:` line | Phase 3, as a check again ("Checking again after a fix") |
| Verification says `problems found` | "If it found problems" in Phase 3 |
| It has `## Tests written` | "Wrapping up" |
| Anything else | the gate before Phase 4 |

If a file has no `Status:` line (an older run), ask the developer if that
phase was finished. Tell them in one sentence where you continue and why.

---

## The four phases

| # | Phase | Skill | Where it runs | Produces |
|---|-------|-------|----------------|----------|
| 1 | Understand the problem, design the solution, challenge it | `/grill-me` | **This conversation** (it starts its own solver and critic) | `docs/grilling/`, `docs/solutions/`, `docs/breakers/`, `docs/critique/`, `docs/map/`, `docs/rules/` |
| — | *Developer approves the solution (inside Phase 1)* | — | **This conversation** | `Status: approved` in the solution file |
| 2 | Build it | `/build-me` | **This conversation** | `docs/build/<slug>.md`, then code, commit by commit |
| — | *Developer approves the commit plan (inside Phase 2, before code)* | — | **This conversation** | a decision |
| 3 | Verify it | `/verify-me` | **Spawned session** | `docs/verification/<slug>.md`, and the results in `docs/rules/<slug>.json` |
| — | *Developer approves moving to tests* | — | **This conversation** | a decision |
| 4 | Test it | `/test-me` | **Spawned session** | test files |

"This conversation" means: invoke the skill directly here, exactly as
if the developer had typed the slash command themselves, and let it
run its normal back-and-forth with the developer.

"Spawned session" means: use the Agent tool to start a brand-new
general-purpose agent with no memory of this conversation. Never use a
fork: a fork carries the whole conversation with it. Give it a fully
self-contained prompt (see below). Move on only when it actually
finishes — never before, and never guess or narrate what it will find.

---

## Phase 1 — grill-me (here)

Invoke `/grill-me` in this conversation with the topic and the slug. It
runs all four of its parts: the questions, the design, the critique, and
the developer's approval. Don't shortcut its questions, answer for the
developer, or start the solver and critic yourself.

Move to Phase 2 only when `docs/solutions/<slug>.md` says
`Status: approved`. That line is there only because the developer said
yes.

If `/grill-me` stops with `Status: waiting for confirmation`, the whole
run stops with it. Tell the developer who has to answer, and that
`/ship-me` continues from here when the answer comes.

## Phase 2 — build-me (here)

Invoke `/build-me` in this conversation using `docs/solutions/<slug>.md`,
`docs/grilling/<slug>.md` and `docs/breakers/<slug>.md`.

This is where the work gets cut into commits. build-me writes its commit
plan to `docs/build/<slug>.md` and stops for the developer to approve it
before writing any code. Let that gate happen; don't approve the plan
on their behalf.

The phase then pauses after every commit for the developer to review
and edit — that's by design. Don't try to speed it up or auto-approve
commits — unless the developer themselves asked to batch specific
commits ("run 3 through 5"); their call, never yours. Wait until every
commit has been built and approved before moving to Phase 3.

## Phase 3 — verify-me (spawned)

Before spawning, ask the developer verify-me's four questions here, in one short
message ("Confirm with the developer before you touch anything" in its SKILL.md): what
to check, which address, who starts the server and which kind of database the real
server uses, if the database is safe for test data, which test account to use for each
other system (files, payments, messages), if emails, payments or messages can reach
real people, and one login for each role plus a second person with the same role.
Suggest an answer for each from the project, so "yes" is enough. But the developer
decides: never fill in the database or the login answer for them. Paste their answers
word for word into the prompt, marked as the developer's confirmed answers.

Then spawn a new agent:

> "Run the `/verify-me` skill. Problem: `docs/grilling/<slug>.md`.
> Solution: `docs/solutions/<slug>.md`. What can break it:
> `docs/breakers/<slug>.md`. Rules with examples: `docs/rules/<slug>.json`.
> What was built: `docs/build/<slug>.md` [list the commits and the changed
> files]. The developer's confirmed answers: [paste]. Write
> `docs/verification/<slug>.md`, and put the results in the rules file. When
> finished, report the file paths, the status, every problem found,
> everything that was not tried, and every question for the developer."

When it finishes, read the result and **stop**. First show the rules picture
(`docs/rules/<slug>.svg`): every rule, what must happen, and what the app really does.
The developer can't see the pictures of a spawned session, so show it here. Then say
in a few lines what works, what doesn't, and **what was not tried**. Ask the questions
from the report, give the file path, and ask the developer whether to go ahead with
tests. Never let verification roll straight into Phase 4 — and if the verify-me
session started writing tests itself, say so, because it wasn't supposed to.

**Go on only when nothing is open.** Each problem is fixed or accepted. Each question
has an answer: write it down as in "Keep the record" of `/build-me`, and check
that case again. The developer knows each case that was not tried, and
said that this is OK. If problems were accepted, set `Status: problems accepted`.

### If it found problems

Don't write tests against behavior that's known to be broken. List each
problem in one or two simple sentences, with the request that proved it.
Say where you think it comes from, because that decides who fixes it:

| Where it comes from | Fixed in |
|---|---|
| The code doesn't do what the solution says | Phase 2 — `/build-me`, "Fixing what /verify-me found" |
| The code follows the solution, but the solution is wrong | Phase 1 — `/grill-me`, "If the design was wrong" |
| Nobody decided what should happen here | Ask the developer. Then "Keep the record" in `/build-me` says if a small commit is enough, or if it needs Phase 1 |

Ask the developer, for each problem: fix it, or accept it? You suggest,
they decide.

- **Fix it.** Run the fix through the phase above, with that phase's
  normal gates. If that was Phase 1, run `/build-me` next: "When the solution
  changed after the build started". Then spawn a new `/verify-me` with the same prompt and the
  same confirmed answers, plus: "This is a re-check. These problems were
  fixed: [list, with the changed files]. Follow 'Checking again after a
  fix'." Then you're back at the top of this section.
- **Accept it.** Write `→ Accepted: "<their words>"` under that problem in
  the verification file. It goes into the final summary under "Still
  open", and `/test-me` writes no test for it.

If the same problem is still there after two fixes, stop fixing. Tell the
developer that the design is probably wrong, and suggest Phase 1.

## Phase 4 — test-me (spawned)

Once verification is settled and the developer has said go, spawn a new
agent:

> "Run the `/test-me` skill using `docs/verification/<slug>.md`. Problem:
> `docs/grilling/<slug>.md`. Rules with examples: `docs/rules/<slug>.json`.
> Follow this project's conventions. When finished, report the tests you wrote,
> the ones you dropped, and the result of the whole test suite."

When it finishes, relay its explanation of each test to the developer.
If it found a real bug, treat it as a problem from verification: go to
"If it found problems". The failing test is the proof, and the fix is
done when it passes.

---

## Wrapping up

Once test-me has finished and all four phases are done, clean up what
the run left behind, and replace the working docs with one summary, so
the commit carries the feature's record and not the pipeline's
scaffolding.

### 1. Clean up the database

Show the "To remove" steps for the dummy data from the verification file
and ask whether to run them now. Do this before the working docs go: the
steps are written nowhere else.

### 2. Write the summary

Draw the final map one more time (`map.md` in the `grill-me` skill's folder) and save
it with `--out docs/<slug>.svg`. Draw the rules picture (`rules.md` in the same
folder) and save it with `--out docs/<slug>-rules.svg`. Then write `docs/<slug>.md`.
These three are the only files from this run that stay, so everything worth keeping
from the phase files has to be in it — once they're deleted, this is the record. Short
and scannable:

```markdown
# <Feature title>

## What changed
<two or three sentences: what the app does now that it didn't before,
and why it was needed>

## Requirements
<the Requirements (copy-paste ready) block from the grilling file,
as-is: what was built, what was deliberately not built, how it was
checked>

![Every rule, and what the app really does](<slug>-rules.svg)

<the table that `rules.mjs` printed: each rule, the real result, and where it
is in the code. Remove the request numbers: that file will be deleted>

## Map
![Map of the change](<slug>.svg)

## Key decisions
- <sub-problem, in a few words> → <chosen option> — <its one-line why>.
  Not <strongest rejected option>: <its one-line Rejected reason>.

## Important assumptions
<every 🔴 from the grilling file, one line each: what we assume, who
confirmed it, or "Accepted risk" with the developer's words — or "none">

## Decided during the build
<every Unplanned: entry from the build file, one line each — or "none">

## What can break it, and how we handle it
<one line per B-number: the case → the commit that handles it → ✅ / ❌ /
not tried, from the verification file's "What can break it" table>

## How it was verified
<one line per R-number: ✅ / ❌ / partly checked, from the "Requirements" table>

## Tests added
<from "Tests written": the test files, and what each test protects>

## Still open
<accepted problems, cases that were not tried, requirements with no test,
anything the critique left for later — or "none">
```

Check every section is filled from the real files before going on.

### 3. Remove the working docs

These are the files this run created:

- `docs/grilling/<slug>.md`
- `docs/solutions/<slug>.md`
- `docs/breakers/<slug>.md`
- `docs/critique/<slug>.md`
- `docs/build/<slug>.md`
- `docs/verification/<slug>.md`
- `docs/map/<slug>.json`, `docs/map/<slug>.svg` and `docs/map/<slug>-commit-*.svg`
- `docs/rules/<slug>.json` and `docs/rules/<slug>.svg`

List them to the developer with the summary's path and ask once:

> "The summary is in `docs/<slug>.md`. Can I delete these working files? You
> cannot get them back."

Untracked files can't be recovered after deletion, so this needs a real
yes.

On yes, delete them before the commit — `git rm` for any that are
already tracked, a plain delete for the rest — and remove any of those
`docs/` sub-folders that are now empty. Delete only these files,
never other runs' files that share the folders.

### 4. Hand over

Give the developer one short message: the summary's path, what was built, what was
tested, anything still open, the files that are not committed yet, and two suggested
commit messages: one for the tests, and one for the summary and deletions (subject
line only, no trailers, same rule as `/build-me`). Then paste the **Requirements**
block and the **Still open** list from the summary, so they can go straight into the
PR description.

---

## Rules

- Never skip a phase's own gate — the rules picture, the solution, the commit
  plan, the stop after each commit, the problems found — to move faster. Each one
  needs a real answer from the developer, not your best guess at what they'd say.
- A spawned phase can't see this conversation. Its prompt has the exact file
  paths, the slug, the skill, and what it must produce.
- If a spawned phase fails, stalls, or its output file doesn't hold up, stop and
  tell the developer. Don't feed a broken output into the next phase.

---

## Done means

- All four phases completed in order, each phase's own completion
  criteria actually met (not assumed).
- verify-me and test-me each ran in their own fresh session, triggered
  once their input was ready and their gate was cleared.
- The developer explicitly approved the solution, the commit plan, and
  the move to tests.
- Every problem that verification or testing found was fixed and checked
  again, or accepted by the developer in their own words.
- `docs/<slug>.md` holds the full summary of the feature, with its map
  `docs/<slug>.svg` and its rules `docs/<slug>-rules.svg`, filled from
  the real phase files, and the final test suite passes, apart from
  failures the developer was told about.
- The developer was asked about leftover dummy data.
- The working docs were deleted after the developer said yes — and only
  those.
- The developer has the summary path, a suggested commit message, and
  the copy-paste requirements block.
