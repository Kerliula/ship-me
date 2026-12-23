# Map — Draw the change so a person understands it

The map is one picture of the whole change: who does what, what is new,
what changes, what was already there, and what goes wrong. The developer
looks at it instead of reading all the files. So it must be **very easy to
understand**. A person who has never seen the code must be able to follow
it.

You describe the boxes and the arrows in a small JSON file. The script
`map.mjs`, in the same folder as this file, draws the picture. Never draw it
by hand, and never write SVG yourself: the picture must look the same every
time, so the developer has to learn it only once.

| When | What you draw |
|---|---|
| `/grill-me`, before the developer approves the solution | the whole change |
| `/build-me`, with the commit plan | the same map, with commit numbers |
| `/build-me`, after each commit or fix | the same map, with what is built now |

---

## Choose the boxes

**A box is a step that a person understands. It is not a file, a class or a
table.** Tell one story with one main person and real numbers, and use the
same ones in every box: Anna, a Burger, 10.00, 50,000 contacts. Add a second
person only if the story needs one, and say who they are: "Ben, not the
owner".

Put these on the map:

- the start: what the person does,
- each step that is new or changes,
- the steps that were already there, if the new steps need them,
- each important refusal or failure, and what the person sees then,
- the end: what the person gets, and
- as a `note`: what is not in this work, or a question people will ask.

Use 6 to 14 boxes. For a SMALL problem, use 3 to 6. If you need more, join
small steps. Join refusals too, if the person sees the same thing. If you
leave a refusal out, say which one when you show the map.

Draw what the files say now. In `/grill-me`, that means after the critique has
passed and no question is open.

## Choose the words

- **Title:** 2 or 3 words that say what happens, about 18 letters. "Save the
  request", not "Request persistence".
- **Text:** one or two lines with a real example, about 24 letters each. "20%
  beats 15%", not "ranks the discounts".
- **Each box must be clear alone.** If a title only makes sense after you read
  the box before it, change it. "Email failed", not "Not sure".
- **Lane:** a place that people know. "Contacts page", "Our server", "Bolt".
  Not "HTTP" or "Domain layer".
- **Arrow label:** only if the arrow isn't clear without it. One or two
  words.

| Code word | Say this |
|---|---|
| "ExportRequestPolicy" | "Check the person: is it Anna?" |
| "dispatch BuildContactExport job" | "Make the file, about 96 seconds" |
| "unique constraint on user_id" | "One export for each person" |
| "returns 409" | "Refused: not for Bolt lines" |
| "webhook" | "Bolt sends us the order" |

The script refuses code words and long text. Then change the words. Don't
change the script.

## Write the file

Write `docs/map/<slug>.json`:

```json
{
  "title": "Contact export",
  "lanes": [
    { "id": "page", "title": "Contacts page" },
    { "id": "server", "title": "Our server", "text": "optional short note" }
  ],
  "boxes": [
    { "id": "click", "lane": "page", "row": 1, "col": 1, "kind": "changed",
      "title": "Click Export", "text": ["Anna gets an answer", "in one second"],
      "commits": ["1"] }
  ],
  "arrows": [ { "from": "click", "to": "save", "label": "optional" } ],
  "commits": [ { "id": "1", "title": "Save an export request" } ],
  "allow": ["GitHub"],
  "legend": { "other": "Bolt decides" }
}
```

- `<slug>` is the same as in the other files of this change.
- `lanes`: 5 or fewer. They are drawn from top to bottom, in this order.
- `kind` is one of: `new`, `changed` (also a new way that replaces an old one),
  `same` (already there), `other` (another team or system does it), `stop`
  (refused or failed), `note` (text only).
- `row` starts at 1 in each lane. `col` is 1 to 4.
- An arrow means "then this happens". Every box that is `new`, `changed` or
  `stop` needs at least one.
- `commits` comes from `/build-me`. Leave it out before that.
- `allow` is for real product names that look like code words. `legend`
  changes a name in the legend. Both are optional.

**Places.** The story goes from left to right and from top to bottom. Put
boxes that follow each other next to each other, or one above the other. Put
a refusal at the side of the step that refuses.

**A later commit can add a step to a path that already works.** Put that step
at the side, not in the middle of the path. If it's in the middle, the path
looks broken until that commit is built.

**After the developer approves the map, never move a box.** They remember
where things are. If the build needs a new box, put it in an empty place. If
a box turns out to be wrong, change its words and tell the developer.

## Draw it and show it

```bash
node <this folder>/map.mjs docs/map/<slug>.json               # the whole change
node <this folder>/map.mjs docs/map/<slug>.json --commit 2    # after commit 2
node <this folder>/map.mjs docs/map/<slug>.json --commit 3,4  # after commits 3 and 4 together
node <this folder>/map.mjs docs/map/<slug>.json --commit F1   # after fix 1
```

The script writes the picture next to the JSON file, and prints the same map
in words. If it refuses, fix every problem on its list and run it again.

Before you show it, look at the map and ask: **"Can a person who never saw
the code tell me what happens, from this picture only?"** If not, change the
words.

**Show the picture itself**, in the chat, if your tools can do that: as an
image with its full path, or in a preview. If they can't, give the full path
and offer to open it: every web browser can show it. A path alone is easy to
skip, so say in one sentence what they will see.

If `node` isn't installed, say so, and write the map in words instead: each
lane, its boxes with their kind, and where each arrow goes.
