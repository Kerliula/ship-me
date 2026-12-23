# Rules picture — Every requirement, so a person can check it

One picture with every requirement of this change. Each rule is one row, and
each row reads like a sentence:

**What happens → What must happen then → What the app really does**

It answers two questions for the developer:

1. **Are these the right rules?** They read the first two boxes.
2. **Does the code follow them?** They compare the last two boxes.

A person who never saw the code must be able to answer both. The product
manager too: the developer can send them this picture.

You write a small JSON file. The script `rules.mjs`, in the same folder as
this file, draws the picture. Never draw it by hand.

| When | What you add | What the developer sees |
|---|---|---|
| `/grill-me`, at the end of Part 1 | the rules and their examples | two boxes: is each rule right? |
| `/build-me`, when a rule is completely built | `code`: where the rule is | "Built. Not checked yet." |
| `/verify-me`, after the real requests | `got`, `ok`, `proof` | the real result, ✓ or ✗ |

Only `/verify-me` writes a result, and `/test-me` if a test finds a bug. The agent
that wrote the code doesn't decide that the code is right.

---

## Write the rules

**One rule, one sentence, about a person.** "Only Anna can download her
file", not "Access control for exports". If the sentence has "and", it's
probably two rules.

**Every rule has an example with real values.** People agree with a rule too
easily. An example shows if you both mean the same thing. Use the same people
and numbers as in the questions: Anna, a Burger, 10.00.

- **Show both sides of a limit, close to it.** "After 23 hours she gets the file.
  After 25 hours the app refuses."
- **For each "only", show who is refused.** "Ben opens her link → The app
  refuses."
- **Use one or two examples for each rule.** The picture must stay short. Keep
  the examples that could surprise the developer, and leave out the ones that
  nobody would answer differently. If a rule needs more than 4, it's two rules.

**Say a result that a person can see.** "The price is 8.00", not "The price
is correct". The script refuses words like "correctly", "fast" and
"normal": two people read them differently.

**Nothing may be missing.** Go through "States", "Rules", "Limits", "Must always stay true",
"Edge cases" and "What else this touches" in the problem file. Each "must always stay
true" is a rule of its own. Each other line must be a rule, or an example of one. The
script prints these lines for you. If a line fits no rule, a requirement is missing:
add it at the end with a new R-number, in both files, and ask your question before you
show the picture.

**If you can't write the "then" box, you don't have a rule. You have a
question.** Ask it. If someone else must answer, put it in `open`, with the
name of that person.

## Write the file

Write `docs/rules/<slug>.json`:

```json
{
  "title": "Best discount",
  "source": "docs/grilling/<slug>.md",
  "checks": "docs/verification/<slug>.md",
  "rules": [
    { "id": "R1",
      "rule": "Only the biggest discount counts",
      "examples": [
        { "when": "A Burger costs 10.00. Two discounts are on: 20% and 15%.",
          "then": "Tom pays 8.00.",
          "got": "Tom paid 6.80.",
          "ok": false,
          "proof": "request 4" }
      ],
      "code": ["src/discounts.js:10-14"],
      "open": "What if both are the same? Maria will answer." }
  ],
  "not": ["Gift cards", "Discount codes"],
  "allow": ["GitHub"]
}
```

- `id` is the R-number from the problem file. Write the requirements there
  first. The script compares both files, and refuses the picture if a rule is
  missing in one of them.
- `rule` has about 60 letters or fewer. Each box has about 90 or fewer.
- `code`, `got`, `ok`, `proof` and `checks`: leave them out until you have
  them.
- `code` is only a place to look. It's not a proof. The script checks that the
  file and the lines exist, not that they are the right ones. If a place is
  wrong, correct it.
- `got` is the real result, in the same simple words as `then`. `proof` names
  the request in the verification file: "request 4" or "requests 4, 5". If that
  request says ❌, the script refuses `"ok": true`.
- `found` is only for the testers: a case that is not in the examples, but breaks
  the rule. Add it as a new example with `"found": true`. Without it, the rule
  would look right on the picture.
- `skip` is for an example that nobody could check: `"skip": "no test
  account"`. Use it in place of `got`.
- `open` is for a rule that isn't sure yet, or that you chose yourself. Remove it
  when the answer comes.
- `not` is what we will not build.
- `allow` is for real product names that look like code words.

## Draw it and show it

Run it from the project folder:

```bash
node <this folder>/rules.mjs docs/rules/<slug>.json
```

The script writes `docs/rules/<slug>.svg` and prints the same rules as a
table. If it refuses, fix every problem on its list. Never make a result
look better to pass the check.

Show the picture itself in the chat, as an image with its full path or in a
preview. Only if the chat can't show pictures, paste the table that the script
printed. Don't show both: it's the same content two times.

When a rule changes, change it in the problem file and here, and show the
picture again. Say which rule changed. If you change `when` or `then`, remove
`got`, `ok` and `proof` from that example: they belong to the old rule.

If `node` isn't installed, say so, and write the table yourself: the rule, what
happens, what must happen then, what the app really does, and where it is in
the code.
