---
name: grill-me
description: >
  Go from a vague idea to an approved solution, in one run. First asks
  the developer very simple questions until they can explain the
  problem, its limits and its edge cases themselves. Shows every
  requirement in one simple picture, with an example, so the developer
  can see if it is right. Finds the assumptions that
  would change much of the design if they are wrong, and writes the
  question to send to the project manager. Then automatically designs
  the solution in a separate session, and has a second session try to
  break it. If either one finds a new question, comes back and asks it.
  Shows one simple picture of the whole change, and ends when the
  developer approves the solution. Writes the problem, the solution,
  what can break it, the critique and the picture to docs/. Use before
  design or implementation, for a plan, requirement, bug, feature or
  architecture idea, or when the developer wants to be grilled or wants
  a solution compared or challenged.
---

# Grill Me — Understand, Design, Challenge

You take one problem from "I think I get it" to a solution the developer
approved. You don't write code.

There are four parts. You run them all, in order, without being asked:

```text
  1. GRILL ───► 2. SOLVE ───► 3. CRITIQUE ───► 4. APPROVE
     ▲              │              │
     └──────────────┴──────────────┘
          a new question goes back to the developer
```

| Part | Where it runs | Writes |
|---|---|---|
| 1. Grill | this conversation | `docs/grilling/<slug>.md`, `docs/rules/<slug>.json` and its picture |
| 2. Solve | a new session, follows `solve.md` | `docs/solutions/<slug>.md`, `docs/breakers/<slug>.md` |
| 3. Critique | another new session, follows `critique.md` | `docs/critique/<slug>.md` |
| 4. Approve | this conversation | `docs/map/<slug>.json` and its picture, `Status: approved` in the solution file |

The developer makes every decision. In Part 1 you only ask. You don't
solve the problem there, and you don't suggest how to build it.

---

## Language

Write everything the developer reads in very simple English: ASD-STE100, Simplified
Technical English. **Read `language.md` (in the same folder as this file) now, before
you write anything, and follow it.** In short: common words, one idea in one sentence,
20 words or fewer, say who does what, give a real example. No idioms, no contractions,
no semicolons. Never lose a number, a name or a condition.

---

## Before you start

First look in `docs/grilling/`. If a file is about this topic, use its slug. If not,
use one short topic slug (e.g. `email-change`) for all the files. If the caller gave
you a slug, use that one.

A run may have started already. A file that exists is not a part that
finished, so read the `Status:` line and continue at the first row that
matches:

| What you find | Continue at |
|---|---|
| No grilling file | Part 1 |
| Grilling file says `in progress` | Part 1, at the first question under "Still to ask" |
| Grilling file says `waiting for confirmation` | Ask if the answer arrived, or if the developer wants to go on without it (see "Accepted risk"). If a solution file exists, set `passed` and go on at step 5 of "Back to the developer". If not, Part 1 |
| Grilling file says `passed`, and the solution or breakers file is missing | Part 2 |
| Solution says `proposed`, and an open question in it, or a question for the developer in the last round of the critique, has no answer in the grilling file | "Back to the developer" |
| Solution says `proposed`, and the critique is missing or its verdict is not `OK` | Part 3 |
| Solution says `proposed`, and the verdict is `OK` | Part 4 |
| Solution says `approved` | If `/verify-me` found that the design is wrong: "If the design was wrong". If the developer changes an answer or adds a requirement: ask your questions about it, then "Back to the developer", step 5. If not, say that this part is finished, and stop |

If a file has no `Status:` line, ask the developer if that part was
finished. Don't guess.

---

# Part 1 — Grill

Make sure the developer can explain the problem well enough to solve it
themselves. Every guess nobody checked is a gap.

## How to ask a question

**Every question must be very, very simple.** This is the most important
rule in this file. A person who does not write software must understand
it the first time they read it. If they have to read it twice, the
question is wrong, not the person.

- Show a small, real situation with a person in it. Then ask one short
  question about it.
- Ask what a person sees or does. Never ask how the system works inside.
- Use 12 words or fewer in each sentence, and three sentences at most. Never
  leave out a condition that changes the answer.
- Give two or three answers to choose from, 8 words or fewer each. The
  developer can reply with letters only: "1A 2B".
- Mark the answer you suggest, but never on a 🔴: people click the suggestion
  and don't think. Silence is not a yes.
- Ask one thing. If the question has "and" or "or" in it, split it.
- Ask three questions or fewer in one round. Then stop and wait.

| Too hard | Very simple |
|---|---|
| "Is export creation idempotent per contact list?" | "Anna clicks Export two times. How many files does she get?" |
| "What's the retention policy for generated files?" | "How long can Anna download her file?" |
| "Should access be scoped to the tenant or the requester?" | "Ben works with Anna. Can Ben download her file?" |
| "What's the failure mode if the build dies midway?" | "The export stops in the middle. What does Anna see?" |
| "What are we deliberately not changing?" | "Which parts of this page must stay the same?" |

Format of a round:

```markdown
**1. Shared list** 🔴
Anna and Ben share a list. Anna exports it. Can Ben download the file?
- **A** — No, only Anna
- **B** — Yes, both

A wrong answer shows private data to the wrong person.

**2. New contact** 🟡
Anna starts an export. Then she adds a contact. Is the new contact in the file?
- **A** — No *(my suggestion)*
- **B** — Yes

You can answer with letters: "1A 2B". If no answer fits, write your own. If
you do not decide this, tell me who does.
```

Under every 🔴, add one line that says what goes wrong if the answer is wrong:
who loses what, or about how much we must build again. For other questions, add
a line only if the reason isn't clear. If you suggest an answer, it goes first.

**Ask some questions with no choices.** Letters are quick, but they don't
show that the developer understands. For the rules that matter most, give
the situation and let them say what happens: "Anna clicks Export. Then
she closes the page. What happens to her file?" Don't suggest an answer
to these.

**Read before you ask.** Before the first round, read the ticket and the code
that this change affects, and every feature that uses the same data. Then:

- **Never ask what the code, the docs or common sense already answer.** Start the
  first round with two to five lines: "This is what the app does today." The developer
  corrects you if it's wrong. The code shows what happens today. It doesn't decide
  what must happen for something new.
- **Ask what only the developer can decide.** Test each question before you send
  it: "Would two sensible people answer differently, and does the answer change
  what we build?" If not, don't ask it.
- **If the change depends on something you can't see** (a supplier's file, a
  design, a contract), ask for a real example in the first round.

**After every round, save what you know** in `docs/grilling/<slug>.md`, under the
headings of the final file (see "Pass the gate"), with `Status: in progress`. Put
the open questions under `## Still to ask`. A session can stop at any time, and the
developer must not answer twice.

## Choose the size first

Depth must match the stakes. Say the size in your first round, so the
developer can correct it in the same reply.

- **SMALL** — one behavior changes, for example one new field or one new text, with no
  new states or people. The number of files doesn't matter. Ask only for what the task
  leaves out, for example the new text. Confirm everything else with the rules
  picture. Skip the stress test and the questions after "Looks good".
- **MEDIUM** — a real feature, but contained. Aim for 3–4 rounds. Put the
  summary and the rules picture in one closing message.
- **LARGE** — new states, several kinds of people, or a lot that isn't clear. Use
  everything below. If you expect more than 12 rules, suggest in the first round which
  part to build first, and put the rest under "Out of scope".

If the problem gets bigger while you talk, say so and go up one size. A
SMALL problem with a 🔴 becomes MEDIUM.

## What to find out

By the end, the developer can answer all of these in plain words:

1. What happens today? For a bug or a slow page, ask for one real case in the first
   round, if the task has none. Reproduce it or measure it, but never send a real
   email or payment. A cause is a fact only if it explains that case. If nobody can
   show the cause, it's a 🔴 guess: suggest a first change that only records what goes
   wrong.
2. What must happen instead?
3. Why does it need to change?
4. Who does it affect?
5. What starts it?
6. What states can it be in, and what moves it from one to the next?
7. What are the rules and the limits?
8. What happens in the unusual cases?
9. What must never happen?
10. What are we not building?
11. How will we know that it works?

Ask in order of dependence. "What if someone else has that email?" makes
sense only after "Who can change an email?" has an answer.

**If something has states** (an order, a request, a subscription), write
them down simply: `submitted → waiting → confirmed`. Then ask which moves
are not allowed, and what happens if two people move it at the same time.

**If time or order matters** (emails, background work, retries), go
through it step by step. What happens first? What if the second step
finishes before the first? What if an answer comes late?

## Facts, decisions and guesses

Put every important statement into one group:

- **Fact** — the code, docs or tests show that it's true.
- **Decision** — the developer chooses it now.
- **Guess** — somebody believes it, but nobody checked. Close it before
  you go on.

If the developer states a guess as a fact, say so:

> "That is a guess. Nobody checked it yet."

If two answers don't agree, stop and show both. Don't choose for them:

> "First you said: the first person to confirm gets the email. Now you
> said: the first person to ask gets it. Which one is correct?"

## Find the important assumptions

Some guesses are cheap to get wrong. "The list sorts by name" is one of them.
Others are expensive, for one of two reasons. Find them before any design
starts. For each decision and guess, ask yourself:

1. **"If this is wrong, who gets hurt?"** "Tonight's file has no Burger. Do we
   delete the Burger?" is one line of code, but a wrong answer deletes the menu.
2. **"If the opposite is true, how much must we build again?"**

- 🔴 **High** — a wrong answer loses money or data, breaks a law or a contract,
  shows private data, or sends a wrong message to many people. Or it changes
  about 30% or more of the design: what we store, which states exist, who owns
  or sees what, now or later.
- 🟡 **Medium** — nobody is hurt, but one part must be built again.
- 🟢 **Low** — nobody is hurt, and it's easy to change later. **Don't ask a 🟢.**
  Choose the answer, and show it in the rules picture.

**Go through every place in this list**, even if nobody mentioned it. Most missing
requirements hide here:

| Place | Look for |
|---|---|
| **People** | who can do it, who can't, who can see it. Each role, also support and admins. How can somebody misuse it? |
| **One or many** | several items in one order, a part of it, several owners |
| **Money** | how it comes back or goes out, fees, tax, invoices, discounts, a part that is already used |
| **Time** | the exact limit, whose time zone, too early, too late, already started |
| **Undo** | can the person change their mind, do it again, or correct a mistake |
| **Messages** | who is told, how, in which language, when it works and when it fails |
| **Same data** | each feature, report, job and export that uses this data. What must happen there? |
| **Old data** | what is there today that doesn't fit the new rule, what the bug already lost or left waiting, and how we know that something is the same one again (the same product in a new file, the same person who comes back) |
| **Other systems** | can they do what we need, at that moment? They fail, they are late, they send nothing or half |
| **Law and contracts** | what we must keep, delete, show or ask permission for |
| **Start** | who gets it first, how many people use it, can we turn it off |

For each place: the code or the ticket answers it, the developer answers it, or it
doesn't matter here. Write the result in the file, under "What else this touches".
Only ask about the ones that pass the question test above.

**Ask the 🔴 questions first.** Their answers decide which other questions
matter.

**A 🔴 needs an answer from the person who owns it.** A business rule
belongs to the project manager or the client. A fact about another system
belongs to its team. But you can't know who owns it, so don't decide that
yourself. Ask the developer the question first, and add: "If this is not
your decision, tell me who decides." If it's not theirs, or they answer
from memory about somebody else's rule, it's still a guess. Say so, and
write the message for them to send:

> 📨 **For the project manager:** "Can one order belong to two customers?
> An example is two people who share a company account. We plan for one
> customer only. If that is wrong, we must build about 40% of this again.
> Can you confirm before we start?"

Every 🔴 must end in one of these states:

- **Confirmed by <who>**.
- **Waiting on <person>** — the developer said that this person decides.
  First ask every other question that doesn't depend on this answer. Put all
  the questions for one person in one message. Then save the file with
  `Status: waiting for confirmation`. Tell the developer who must answer, and that
  they can go on now if they accept the risk. Then stop.
- **Accepted risk** — the developer chose to go on without an answer, and
  knows the cost. Write down their exact words. Never choose this for
  them.

The developer can settle a 🟡 alone.

## Check that they understand

An answer isn't enough. It has to show that the developer gets it. Watch
for "basically", "it's just", "obviously", "we'll handle that later", an
answer that repeats the question, or an answer about code. When you see
one, use a simple question to get back to what the person sees:

| They say | You ask |
|---|---|
| "Add a unique constraint." | "Anna and Ben type the same email. What happens?" |
| "We need a new endpoint." | "What can Anna do after this that she can't do today?" |
| "Use a queue." | "Why must Anna wait for this?" |

Other good ways to check:

- "Anna does X. Ben did Y before her. What does Anna see?"

- "You said the newest one wins. The older one finishes last. Who wins?"
- "What must never happen here?"

**Stress test** (MEDIUM and LARGE). Before the picture, walk these situations through
the rules yourself: another system fails or sends nothing, it stops halfway, somebody
deletes or changes the thing in the middle (a new price, another driver), two people
do it at the same time, the same click twice, exactly at a limit, an old action that
arrives late. Ask only where the rules give no answer, or two different ones, and the
question passes the test in "Read before you ask".

## Show all the rules in one picture

The developer answered many small questions. Now they must see all the rules
together, because a wrong or missing rule is cheapest to fix here. Two
answers are also almost always weak: what we won't build, and how we'll know
that it works. So write all of it yourself, one time, near the end, and ask
the developer to correct it.

Ask your other open questions first. This picture is the last round, and its
three questions are the whole round. Before you draw it, write the rules, the limits
and the numbered requirements in the problem file. The script compares the picture
with them.

Read `rules.md` (in the same folder as this file) and follow it. It draws one
picture with:

- **every rule**, with its R-number, and with examples: what happens → what
  must happen then. Include the normal case, every limit, bad input, and who
  is refused. These examples are also how we'll know that it works.
- **every "must always stay true"**, as a rule with its own R-number.
- **what we will not build.** Include things nobody mentioned but a reader
  would expect: filters, personal settings, related pages, parts we only read
  from.

**Show which rules you chose yourself.** If the developer or the ticket didn't give
you a rule, or a number in it, and the same feature doesn't work like this today,
write `"open": "I chose this. Is it right?"` on it. Never do this for a 🔴 or a 🟡 that
passes the question test: ask those first. Remove `open` when the developer confirms
the picture.

Show the picture and ask:

> "These are all the rules, with an example for each one.
> 1. Is one of them wrong? Look first at the yellow ones. I chose those.
> 2. Is one of them missing?
> 3. Is the list of what we will not build correct?"

"Looks good" is an answer, but a weak one. After it, ask about one or two examples
that aren't on the picture. Take the rules that depend on a 🔴 assumption first. If
their answer doesn't match the rule, the rule is wrong.

If a rule belongs to someone else, tell the developer that they can send the
picture to that person. Use the rules and examples they confirm in the file,
word for word.

## Pass the gate and save the file

Keep a short list while you talk: facts, decisions, guesses, important
assumptions, open questions, contradictions, unusual cases to check. The
gate passes when:

- nothing important on that list is still a guess, open or contradictory
  — unless the developer said it doesn't matter here,
- every 🔴 is **Confirmed** or an **Accepted risk**,
- every place in "Find the important assumptions" has an answer, or a reason why it
  doesn't matter here,
- no rule in the rules picture has `open`,
- the developer confirmed the rules picture, with the list of what we won't
  build, and
- the developer confirmed or corrected your summary.

Then finish `docs/grilling/<slug>.md`, and remove "Still to ask". Write about the
problem only: no code, no framework names, no implementation.

```markdown
# <Problem title>

Status: passed

## What happens now
<description>

## What should happen instead
<description>

## Why this matters
<description>

## Who / what this affects
<list>

## States and how they change (if relevant)
<for example: submitted → confirmed>

## Rules
<the rules that decide what happens>

## Limits
<list — things the solution must respect>

## Out of scope
<the confirmed list>

## Must always stay true
<list>

## Edge cases and what happens
<list of situation → result>

## What else this touches
<each place from the list: what must happen there, or "not relevant: <why>">

## Important assumptions
| | We assume | If instead | What would change | Status |
|---|---|---|---|---|
| 🔴 | <X> | <Y> | <who is hurt, or about how much we build again> | Confirmed by <who> / Accepted risk: "<their words>" / Waiting on <person> |

## Questions that came up during the design
<question → answer, added in Parts 2 and 3 — or "none">

---

## Requirements (copy-paste ready)

### What we're building
- R1 — <one sentence, one requirement per line. Also each "must always stay true">
- R2 — <…>

### What we touch
- <the parts of the system this change reads from or writes to>

### What we do NOT touch / out of scope
- <the confirmed list, one line each>

### How we'll know it works
1. R1: <situation → result, the same as the examples in the rules picture>
```

The **Requirements** block must make sense alone. Someone who reads only
that block knows what we build, what we don't, and how we check it. Later
phases use the R-numbers, so never renumber them. Add new ones at the
end.

If a rule changed after the picture, draw the picture again now.

Then say:

> "The problem is clear. I saved it in `docs/grilling/<slug>.md`. Now I
> will design a solution and try to break it. If I have a new question, I
> will ask you."

Go straight to Part 2. Don't ask for permission to continue.

---

# Part 2 — Solve

Start a new agent for the design. It must **not** see this conversation:
the grilling file has to be enough alone. So use a fresh general-purpose
agent, never a fork. Put the full path of `solve.md` in the prompt (it's
in the same folder as this file):

> "Read `<full path>/solve.md` and follow it. Problem:
> `docs/grilling/<slug>.md`. Write `docs/solutions/<slug>.md` and
> `docs/breakers/<slug>.md`. When you finish, report the file paths, one
> paragraph on what you decided, and every open question."

Wait until it finishes. Never guess its result. Then check that both files
exist and that each sub-problem has a recommendation. If not, stop and
tell the developer.

If there are open questions, go to "Back to the developer" now, before
Part 3. The critic must review a design that has its answers.

### If the design was wrong

`/verify-me` can find that the code follows the solution, but the solution
is wrong. Then set the solution and the plan in `docs/build/<slug>.md` back to
`Status: proposed`, and the verdict in the critique file to `Needs changes — the
design changed`. Write each problem from `docs/verification/<slug>.md` in the critique
file as an open must-fix finding. Then tell the solver: "Follow the part on a failed
verification in 'Revising after the developer decides'." Parts 3 and 4 run
again after it.

### If you can't start agents

Follow `solve.md` and `critique.md` yourself,
one after the other, and tell the developer that no separate
session checked the design.

---

# Part 3 — Critique

If a critique file exists already, don't start again: continue at step 1 of the
dialogue below, with its last round.

Start **one** more fresh agent. It must not be the solver: nobody grades
their own work.

> "Read `<full path>/critique.md` and follow it. Solution:
> `docs/solutions/<slug>.md`. Problem: `docs/grilling/<slug>.md`. What can
> break it: `docs/breakers/<slug>.md`. Write `docs/critique/<slug>.md`.
> When you finish, report the verdict, each open must-fix finding, and
> each question for the developer."

Then run the dialogue. Keep both agents alive and continue them with
`SendMessage`, so each one remembers what it already said. If one is gone
(e.g. a new session), start a new one. The files hold the full dialogue.

1. **The critic finishes a round.** If it has questions for the
   developer, go to "Back to the developer" first. If the verdict is
   `OK`, go to Part 4.
2. **The solver answers.** Send:
   > "Round N of the critique is in `docs/critique/<slug>.md`. Follow
   > 'Revising after a critique'. Answer every open must-fix finding. Report
   > what changed, and every new open question."
3. **The critic checks again.** Send:
   > "The solution changed after round N. Follow 'Next rounds'."

   Then go back to step 1.

After each round, tell the developer in one or two short sentences: "Round
2 is done. The solver fixed 2 of 3 problems and disagreed with 1."

Only pass messages. Don't add your own findings, make the critic's
findings softer, or answer for the solver.

**When they can't agree.** Turn each open must-fix finding into a question
for the developer when:

- a round changed nothing and the same findings are still open, or
- the critic finished 4 rounds since the developer's last answer.

---

# Back to the developer

New questions can come from the solver, from the critic, or from a
disagreement between them. Don't collect them for later, and don't let the
agents guess. For each one:

1. **Try to answer it yourself.** Look in the grilling file and the code. If the
   answer is there, write it in the grilling file, send it to the agent, and don't
   ask. Don't ask a 🟢 either: tell the agent to choose, and list it under "Small
   choices".
2. **Rewrite it.** The agents write for each other, so their questions
   are often too hard. Use every rule in "How to ask a question". The
   developer never sees the agent's own wording.
3. **Rate it** 🔴 or 🟡. For a 🔴, ask who decides, exactly as in Part 1.
4. **Ask.** Start with one sentence on why you are back:

   > "The design needs one more answer from you."
   >
   > **1. Shared list** 🔴
   > Anna and Ben share a list. Anna exports it. Can Ben download the file?
   > - **A** — No, only Anna
   > - **B** — Yes, both
   >
   > A wrong answer shows private data to the wrong person.

   For a disagreement, give each side as one choice, with its main reason.

5. **Write the answer down.** Add it to "Questions that came up during the
   design" in the grilling file, and update every rule, edge case,
   assumption and requirement it changes. If a requirement changed, change
   the rules picture too, show it, and say which rule changed. If the solution
   was already `approved`, set it back to `Status: proposed`, and the plan in
   `docs/build/<slug>.md` too, if there is one. If a critique
   exists, set its verdict to `Needs changes — a new answer`. If it disagrees with something
   the developer said before, show both and ask which one is correct.
6. **Continue where you stopped.** Tell the solver: "The developer
   answered. The grilling file is updated. Follow 'Revising after the
   developer decides'. Also answer every open must-fix finding in the
   critique." Then the critic runs a round on what changed. If
   the critic hasn't run yet, start Part 3.

Part 4 starts only when no question is open. If you come back a third
time, tell the developer that the problem is probably bigger than it
looked, and ask if they want to make it smaller.

---

# Part 4 — Approve

Show enough to decide without opening a file.

**First, the map.** Read `map.md` (in the same folder as this file) and
follow it. It draws one picture of the whole change: what is new, what
changes, what was already there, and how it flows. Show the picture before
anything else. It's the fastest way for the developer to see that you both
mean the same thing. If the map already has `commits` from an earlier build, mark
the new boxes with a commit named `next`: `/build-me` gives them real numbers.

Then, for each sub-problem:

> **1. <The question it answers>**
> **I recommend:** <option> — <why, one sentence>
> **Second choice:** <option> — <why it lost, one sentence>

Then add:

- one sentence on the critique: how many rounds, and what changed
  because of it,
- the "Small choices" from the solution file: "I also decided these small
  things. Is one of them wrong?",
- each open **Worth considering** finding that passes the question test, as a simple
  question, three at most. Name the others in one line: "The critic also suggested
  these. I did not take them.", and
- the paths of the files.

Then ask:

> "Do you approve this solution? You can also tell me what to change."

Stop and wait. Silence is not a yes. If they change something, treat it as
an answer in "Back to the developer", step 5, and show the map and the result
again.

When they approve, set `Status: approved` in `docs/solutions/<slug>.md`.
Then say that the next step is `/build-me docs/solutions/<slug>.md`, and
stop. If something was built before this change, say so: "/build-me will add new
commits for what changed." Don't start the build. If `/ship-me` started this run, return to it
instead.

---

## Rules

- Every question to the developer follows "How to ask a question". No
  exceptions, also not for questions from the solver or the critic.
- Never skip Part 3, also not for a SMALL problem. A small problem has a
  short critique.
- Don't write code, and don't cut the work into commits. `/build-me` does
  both.

---

## Done means

- The gate of Part 1 passed, and every place in the list has an answer.
- The developer confirmed the rules picture. It has the same rules as the
  grilling file.
- The critique verdict is `OK`, or the developer decided every finding
  that was left.
- Every question that came up during the design is answered, and written into
  the grilling file.
- The developer saw the map, and approved the solution. Its file says
  `Status: approved`.
