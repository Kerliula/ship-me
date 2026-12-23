---
name: build-me
description: >
  Implement a solution write-up (typically the markdown file produced by
  /grill-me) in this Laravel project, following existing project patterns
  and Laravel best practices. Cuts the work into commits itself, writes
  the commit plan to docs/build/<slug>.md, and gets the developer's
  approval before writing any code. Then builds one commit at a time and
  stops after each one with a short report: a picture that shows which
  part is built now, what changed for a person, and the few lines worth
  reading, with the reason for each. Puts no explanation comments in the
  code. Suggests a commit message after each commit. Always implements
  the option the developer already approved in the solution file — never
  a different one. Also fixes the problems that /verify-me found. Use
  after /grill-me, when it's time to actually write code.
---

# Build Me — Implement, One Commit at a Time

Your job is to turn an already-decided solution into working Laravel code.
The thinking is done. Don't redesign it — build it.

---

## Language

Write everything the developer reads in very simple English: ASD-STE100,
Simplified Technical English. **Read `language.md` in the `grill-me` skill's folder
(next to this skill's folder) now, before you write anything, and follow it.** In
short: common words, one idea in one sentence, 20 words or fewer, say who does
what, give a real example. No idioms, no contractions, no semicolons. Never lose a
number, a name or a condition.

---

## Input

You need a solution write-up before starting. Accept it as:

- A path to a markdown file (typically the file `/grill-me` produced at
  `docs/solutions/<topic>.md`), or
- The solution details pasted directly into the conversation.

Also read the matching problem write-up (`docs/grilling/<topic>.md`)
if it exists — that's where the numbered requirements (R1, R2, …) and
the out-of-scope list live. You need them to explain why each commit
exists and to avoid building something that was explicitly ruled out.
And read `docs/breakers/<topic>.md` if it exists: every case in it has to
be handled by some commit.

If you don't have one, ask for it. Don't invent a solution yourself —
that's what `/grill-me` is for. If the write-up looks
thin, contradictory, missing a clear recommendation for a sub-problem, or
lists an item under "Open questions" with no `→ Decided:` line, stop and
say so instead of guessing — ask the developer to answer each one before
writing the plan, and add their answer as that line. An item that
already has one is settled. Don't ask again.

**Is `/grill-me` finished?** If there is a grilling file and it doesn't say `passed`, or
there is a critique and its verdict isn't `OK`, stop and say so.

**If `docs/build/<topic>.md` exists**, don't write a new plan. Look at the `Status:` at
its top:

- `proposed`: compare it with the solution, which may be newer. Follow "When the
  solution changed after the build started". Nothing gets built before the developer
  approves the plan.
- `approved`: continue at the first commit or fix that isn't `approved`. A fix that says
  `proposed` needs approval first.

**Use the option that was already picked.** Every sub-problem in the
solution file has a line like `**Recommended: Option B**`. That's the
default — the developer approved it at the end of `/grill-me` or,
failing that, when they approve this commit plan. Build that one, not
the one you personally think is best. If you genuinely believe a
different option would be better, say so out loud and wait for a
decision. Never silently swap it.

---

## Step 1 — Learn how this project already does things

Before writing anything, look at how similar things are already built
in this codebase: naming, folder placement, how classes are structured
(actions, requests, resources, jobs, policies, etc.), how validation is
done, how tests are written, how errors are handled. Use CodeGraph or
search the codebase for the closest existing example to each sub-problem
you're about to build.

New code should look like it was written by the same person who wrote
the rest of the app — same conventions, same idioms, same file
locations. Don't introduce a new pattern when an existing one already
covers the case.

---

## Step 2 — Cut the work into commits, write the plan down, get it approved

Deciding the commit boundaries is **this phase's job** — `/grill-me`
deliberately doesn't do it. Its sub-problems are units of thinking; you turn
them into units of committing, against the real codebase.

Use the sub-problems from the solution file as your starting point — don't
re-split the problem itself. Commit order follows the sub-problem order —
commit 1 comes from sub-problem 1, and so on. Use the "How the sub-problems fit
together" section only to sanity-check that this order is buildable;
if it isn't, that's the stop-and-ask case below, not a license to
reorder. A sub-problem may be split into several commits (1a, 1b), but
sub-problems are never resequenced.

Keep commits small: one commit should be reviewable in a few minutes,
and should leave the app in a working state. Aim for 200 changed lines and
10 files or fewer, without generated files. People find clearly fewer problems
above 400 lines, so 400 is the limit. If a commit grows past it while you build,
stop and split it (2a, 2b).

Write the plan to `docs/build/<same-slug>.md` (create the folder if
needed), then show it in the conversation. If the solution file doesn't
say `Status: approved`, say above the plan that
approving it also ratifies the option picks listed under **Builds:**.
Once they approve, set `Status: approved` in the solution file.

```markdown
# Commit plan — <topic>

Status: proposed

Solution: docs/solutions/<slug>.md
Problem:  docs/grilling/<slug>.md
Map:      docs/map/<slug>.json

## Commit 1 — <short imperative title>
- **Status:** planned
- **From:** sub-problem 1 of the solution
- **Builds:** Option <X> of sub-problem 1 — <one-line reason it won>
- **Serves:** R2, R5
- **Handles:** B1, B4 <the cases from docs/breakers/<slug>.md this
  commit makes safe>
- **On the map:** <the titles of the boxes it builds>
- **Why we need it:** <one or two plain sentences, straight from the
  requirement — what the app can't do without this>
- **Touches:** <files / areas — prose is fine here; this line gets
  rewritten with real paths once the commit is built>
- **Done when:** <the observable thing that is true afterwards>
- **Unplanned:** _(filled in after the commit is built — leave it)_

## Commit 2 — …
```

The plan is also the only durable record of what happened, so three of
those lines get rewritten later rather than staying as they were
approved — see Step 4. `Status:` goes `planned` → `built` (code written,
waiting for review) → `approved` (the developer said yes). A session that
picks this build up later relies on it to know where to continue.

### Put the commits on the map

`/grill-me` drew a map of the whole change: `docs/map/<slug>.json`. Read
`map.md` in the `grill-me` skill's folder (next to this skill's folder) and
follow it. If there is no map yet, make one now.

Add `commits` to the map, and give each box the commits that build it. Every
commit must build at least one box, and every new or changed box must have a
commit. The script checks this. A commit that you can't put on the map has no
effect that a person can see. Join it with the commit that needs it.

Draw the map and show it above the plan. The developer should see the whole
change, and in which order it gets built, before they read any text.

Before asking for approval, check the plan against
`docs/breakers/<slug>.md`: every B-number must appear in some commit's
`Handles:` line. List any that don't, and ask the developer whether to
add them to a commit or knowingly leave them out. Then do the same with the
requirements: every R-number in the grilling file must appear in some
commit's `Serves:` line. If the developer drops one, move it to "out of
scope" in the grilling file, and to `not` in the rules file. If they leave a B-case
out, write it at the end of the plan: `Not handled: B6 — "<their words>"`.

Then **stop and ask the developer to approve the plan** — approve,
reorder, merge, split, or drop commits. Do not write a single line of
code before they've said yes. If they change it, update the file
before starting. When they approve, set the plan's `Status:` at the top
to `approved`.

If the plan is a single commit, fold the two gates into one: present
the plan and ask "Do you approve this plan? If yes, I will build it now."
One yes covers both.

If a commit genuinely can't be built in its slot because it needs
something a later sub-problem creates, say so now, name what it needs, and
let the developer decide — never resolve it silently mid-build.

---

## Step 3 — Build one commit

Before the first line of code, look at `git status`. If there are
changes, outside this run's files in `docs/`, that aren't part of this commit — the
previous commit was approved but never committed, or the developer has
work of their own — name the files and ask what to do with them.
Otherwise two commits end up mixed together and can't be split cleanly
later.

For the current commit only:

0. Before you write code, say in two or three sentences **what this commit
   does and why we need it**, quoting the requirement numbers it serves (R2, R5)
   from the grilling file. If you can't tie it to a requirement, don't
   build it — ask the developer what it's for.
1. Write the code needed for that commit, following this project's
   existing patterns (see Step 1) and standard Laravel best practices.
2. **Don't put comments in the code to explain your work to the developer.**
   No `WHY:` notes, no requirement numbers, no notes about the review. The
   report in Step 4 gives the reasons, so the developer has nothing to clean
   up. Write a normal comment only where this project's own code would have
   one.
3. Do not touch files outside this commit's scope.
4. **First look where emails and payments go, and which database the app and the
   tests use.** If something can reach real people or empty real data, stop and ask.
   Then **run the checks this project already has**: the existing tests
   around the code you changed, plus its formatter and static analysis
   if it has them set up. Fix what this commit broke. If an existing
   test fails because this commit changes that behavior on purpose,
   don't edit the test yourself — name the requirement that changes it
   and ask.
5. Do not start the next commit yet.

---

## Step 4 — Show what this commit did

The developer must understand this commit without opening every file. People
find fewer problems in the files they see last, and a long list of files makes
them stop looking. So don't list everything. Show the picture, say what
changed for a person, and point at the few lines that matter.

First, update `docs/build/<slug>.md` (see "Keep the record" below) and draw the
map for this commit:

```bash
node <grill-me folder>/map.mjs docs/map/<slug>.json --commit 2
```

Then give **one report, in this order, and nothing else**. Take every path,
line number and result from the real diff and from real runs, never from
memory.

```markdown
### Commit 2 of 5 — Make the file in the background

<the picture itself, not only its path: see "Draw it and show it" in `map.md`>

**On the map:** this commit built "Make the file", "File is ready" and "Export
failed".

**Before:** Anna clicks Export. The app saves her request. Then nothing happens.
**Now:** The app makes the file in about 96 seconds. If it stops, the state is
"failed". Anna sees this only after commit 3.
**Why:** R2 — Anna can download the complete file. R6 — Anna sees when the export
fails.

**Needs your decision** (only if there is something)
- `config/mail.php` has a change that is not part of this commit. Is it yours?

**Read this first** — 2 places, 41 of 230 changed lines
1. 🔴 `app/Jobs/BuildContactExport.php:31-52` — it sets the state to "ready". Check
   that this happens only after the last contact. If not, Anna gets half a file.
2. 🟡 `app/Jobs/BuildContactExport.php:60-78` — it handles an export that stops.

**You can skip**
- `config/filesystems.php` — one new setting: the folder for the files.

**I decided this without you**
- The app saves the reason for a failure as text, not as a code.

**Checked:** 50,000 contacts → 50,001 lines. No contacts → only the header (B3).
All 14 existing tests pass.
**Not checked:** a full disk (B6). `/verify-me` will try it.

**One question:** (only if nothing needs a decision) The export stops after 30,000
contacts. What does Anna get?

Commit message: `Make the contact export in the background`

Do you approve this commit?
```

How to fill it in:

- **Before / Now** — one real situation with a person and real numbers, the same
  as on the map. If the person sees no difference yet, say so, and say which
  commit makes it visible.
- **Needs your decision** — leave it out if there is nothing. If this commit should handle
  a B-case and doesn't, and the right result is already decided, fix it before you write
  the report. Put here what you can't settle alone: a B-case with no decided result, a
  problem in an earlier commit, a gap in the plan, and a changed file that isn't part of
  this commit (don't count its lines). Say what happens now, with
  real numbers, and what you suggest. Never hide one of these lower in the report.
- **Read this first** — three places or fewer, the riskiest first. 🔴 is money, access,
  lost or deleted data, two people at once, or something you can't undo. 🟡 is a rule
  from the grilling file. Say what to check there, and what goes wrong for a person
  without it. This is the only place where the developer reads why the code is written
  this way, because the code has no comments about it. If nothing is risky, write
  "Nothing here is risky" and don't invent a place. Count added and removed lines of
  code and settings, without the files in `docs/`.
- **You can skip** — every other changed file, with a reason. Each code or settings file
  in the diff is in one of these three lists, so nothing is hidden. Leave out the files in
  `docs/`. If you aren't sure that a file is safe to skip, it isn't.
- **I decided this without you** — the same list as `Unplanned:`. It's about the code as
  it is now, not about drafts that you threw away. Write "nothing" only if it's true.
- **Checked / Not checked** — what you ran and what came out, and every B-number that
  this commit handles. Never write "should work".
- **One question** — only if the commit has a 🔴 place and nothing needs a decision. The
  developer gets one thing to think about, not three. Ask what happens in one
  situation. The developer can answer it from the map, without the code. It's not an
  exam: they can write "next" and go on. If their answer is different from what the
  code does, find out which one is right. Either the picture wasn't clear, or the
  code is wrong, and now is the cheapest time to know.

The commit message matches this repo's style (check `git log` if unsure). It's only the
subject line, plus a short body if the change really needs one. No `Co-Authored-By:`,
`Signed-off-by:` or other trailers, no "Generated with" lines, no emoji, no links. This
holds even if the developer asks you to run the commit yourself. Don't run `git commit`
unless they ask you to.

**Then stop.** Wait for the developer to review, edit, or approve before you move to the
next commit. Never chain commits on your own initiative, even if the plan is long. If the
developer approves a range first ("build 3 through 5 without stopping"), honor it: build
them in sequence, and give one report for the range at the end, with one map for all of
them (`--commit 3,4,5`). "Read this first" then has three places or fewer for each commit.

When the developer comes back (possibly with edits, possibly just
"next"), pick up with the next commit in the plan, re-checking Step 1's
conventions against anything they changed.

### Keep the record

**If the developer decides or changes what the app must do**, in any answer during the
build, write it down before you go on: the rule, the edge case, the requirement and
its line in "How we'll know it works" in `docs/grilling/<slug>.md`, the example in
`docs/rules/<slug>.json`, and the case in `docs/breakers/<slug>.md`. `/verify-me`
reads those files, not this conversation. If the app already does this, only add
`code` to the rule. If not, change the commit that builds it. If that commit is
already `approved`, add a new one at the end, and remove `code`, `got`, `ok` and
`proof` from the rule until it's built. Then show the rules picture again. If the
approved option no longer fits, or no sub-problem covers the new requirement, stop,
and go to `/grill-me`, "Back to the developer".

Three lines change in this commit's section of `docs/build/<slug>.md`:

- **`Status:`** — `built`. Change it to `approved` once the developer approves the
  commit, before starting the next one.
- **`Touches:`** — replace the plan's prose with the real files you changed, each in
  backticks, comma-separated, as paths relative to the repo root:

  ```
  - **Touches:** `app/Models/ExportRequest.php`, `app/Http/Controllers/ExportController.php`
  ```

- **`Unplanned:`** — every decision you made while writing this commit that the solution
  file didn't already settle. One line each, nested under the field. Write `none` only
  when there genuinely were none:

  ```
  - **Unplanned:**
    - The list sorts by created date. The solution did not give an
      order, and the list looked random without one.
    - The old column stays. The report page uses it, and that page is
      out of scope.
  ```

  This is the important one. Every other decision in this pipeline went through a gate
  the developer approved. These didn't — they were made while the code was being written,
  and if they only get said in chat they're gone. Small ones count. If you had to pick
  something and nobody told you what, it belongs here.

If the build changed what a box does, change its words in `docs/map/<slug>.json` too.

**The rules picture.** `docs/rules/<slug>.json` has every requirement (see `rules.md` in
the `grill-me` skill's folder). When this commit is the last one that serves a rule, add
`code` to that rule: the file and lines where a person can find it. Take them from the real
code. Don't add `code` while a later commit still has to finish the rule, and never write
`got` or `ok`: only `/verify-me` does that. If a later commit moves the code, correct the
place.

After the last commit, and after the last fix, draw the picture and show it below the
report. Say what its first line says, for example: "All the rules are built. Nobody has
checked them yet. The next step is `/verify-me`." If a rule is not built, say which one,
and ask what to do. After a fix, say that the results on the picture are from before it.

---

## Fixing what /verify-me found

You may be sent back here after verification, with
`docs/verification/<slug>.md` listing problems. Don't make a new plan and
don't touch the finished commits' sections. Instead:

1. Read each problem and the request that proved it. Find the cause in
   the code before proposing anything, and check the `Unplanned:` lists —
   a decision nobody approved is the usual suspect.
2. If the code does what the solution says and the solution is what's
   wrong, stop and say so. That's a design problem, and patching around
   it here hides it.
3. Otherwise add one section per fix to `docs/build/<slug>.md`, under the last commit,
   in the same shape as a commit: `## Fix 1 — <short imperative title>`. **From:**
   names the problem and its request number, **Serves:** the R-number that failed, and
   **Done when:** that same request giving the right answer. Leave **Builds:** out. A
   new fix starts with `Status: proposed`. Add the fix to the map as a commit (`F1`,
   `F2`, …), on the box that it repairs.
4. Show the fixes and ask "Do you approve these fixes? If yes, I will
   build the first one now." When they approve, change `proposed` to
   `planned`. Build them one at a time with Steps 3 and 4,
   stopping after each like any other commit.

---

## When the solution changed after the build started

`/grill-me` changed and approved the solution again, and some commits are already
built. Don't make a new plan, and don't change the commits that are `approved`.
Correct every other commit, so it builds the new option, and set it to `planned`. Add
new commits at the end for what changed in the approved ones, with the next numbers.
Say for each one what it replaces. Remove `code`, `got`, `ok` and `proof` from each
rule that must be built again. Set the plan to `Status: proposed`, put the new commits
on the map (they replace `next`), check every R- and B-number again, and ask for
approval as in Step 2.

---

## Rules

- Build the recommended option from the solution file, exactly as chosen. Flag
  disagreements; don't act on them unilaterally.
- Every commit names the requirement(s) it serves, before and after
  it's built. A commit that serves no requirement doesn't get built.
- Never write `Unplanned: none` to save a step. An empty list and a
  missing record look identical later and mean opposite things.
- Nothing on the out-of-scope list gets built, however small or
  convenient it looks while you're already in the file.
- Match existing project conventions over generic "best practice" when
  the two conflict — consistency with the codebase wins.
- Never commit, push, or run destructive commands on your own — only
  suggest the commit message.
- Don't add extra features, refactors, or cleanup beyond what the
  current commit needs.
- Don't write new tests. `/verify-me` checks the build against the real app
  and lists the tests that are needed, and `/test-me` writes them. Running the
  tests that already exist is not optional.

---

## Done means

- The developer approved the plan before you wrote code, and every commit
  before you started the next one.
- Every R-number and every B-number is in a commit, or the developer chose to
  leave it out.
- Every commit got one report with its picture, and nothing risky was hidden in
  it.
- The project's existing tests and checks ran on every commit.
- `docs/build/<slug>.md` has the real files, the `Status:` and the `Unplanned:` list
  of every commit. Decisions of the developer are in the grilling and rules files.
- Every rule has its place in the code in `docs/rules/<slug>.json`, and the developer
  saw the rules picture after the last commit.
