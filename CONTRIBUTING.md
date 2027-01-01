# Contributing to AI Security Cards

The most useful contributions are corrections to existing cards and well-sourced new cards.

You can contribute in two ways:

- **Without code:** open an issue with the "Card correction" or "New card" form.
- **With a pull request:** edit the data in `index.html` as described below.

## Where the data lives

Everything is in `index.html`, inside the one `<script>` block, as three constants:

- `const U`: the sources.
- `const DECKS`: the nine decks.
- `const CARDS`: the cards and their questions.

There is no build step. Edit the file, open it in a browser to see the result, and run the validator.

## Source schema

Each entry in `U` is `KEY:[short label, full name, url]`.

```js
CSA:["CSA","Cloud Security Alliance, MCP Tool Poisoning and Rug Pull Attacks (May 2026)","https://labs.cloudsecurityalliance.org/research-rb/csa-whitepaper-mcp-security-tool-poisoning-20260506-csa-styl/"],
```

- `KEY` is a short code in capitals that cards refer to. It must be unique.
- The short label is what the reader sees on the source chip. **End it with `*` if the source is secondary reporting** (press, or a vendor writing about someone else's incident), for example `"Dark Reading*"`.
- The full name says who published it and what it is.
- The url must start with `https://`.
- Every source must be used by at least one card. Remove a source when its last card goes.

## Card schema

| Field | Required | Meaning |
| --- | --- | --- |
| `id` | yes | Unique id: one lower-case letter and two digits, such as `m01`. Never change or reuse an id. Saved progress and error reports depend on it. |
| `c` | yes | Deck key. One of `incident`, `mdl`, `aof`, `y2026`, `agentic`, `llm`, `mcp`, `def`, `pqc`. |
| `s` | yes | Array of one or more source keys from `U`. Put the primary source first. |
| `t` | yes | Title, in sentence case. |
| `d` | story cards | Date of the event as text, such as `"June 2025"` or `"September to November 2025"`. |
| `b` | story cards | Reading sections as an array of `[label, text]` pairs, usually "What happened", "How" and "Lesson". |
| `w` and `k` | concept cards | `w` is what it is. `k` is what to do. A card has either `b` or both `w` and `k`. |
| `q` | yes | The question. |
| `o` | yes | Exactly four options. **The correct option is first.** The game shuffles them when it shows the question. |
| `x` | yes | The explanation shown after the answer. |
| `more` | no | Extra questions on the same card: an array of objects with `q`, `o` and `x`. |

### Worked example

This is card `m01` from the MCP and AI supply chain deck, exactly as it appears in `index.html`. It is a concept card.

```js
 {id:"m01",c:"mcp",s:["CSA"],t:"MCP tool poisoning",
  w:"A malicious or compromised MCP server hides instructions in a tool's description. The model reads the description as part of its context, but the user usually never sees it. Invariant Labs disclosed the technique in April 2025.",
  k:"Review tool descriptions as you would review code, and show them to the person approving the tool.",
  q:"A developer approves a new MCP server after reading its tool names in the approval dialog. What did that review miss?",
  o:["The tool descriptions, which the model reads and the user rarely sees","The server's uptime record, which decides how often its tools time out","The tool arguments, which are encrypted before the model sees them","The server's licence terms, which decide who may call each tool"],
  x:"Tool poisoning hides instructions in the description. It is part of the model's context, so review it like code."},
```

A story card has `d` and `b` in place of `w` and `k`. Card `i01` (EchoLeak) in `index.html` is a good model, and it also shows a `more` question.

Add a new card inside its deck's block in `CARDS`. Incident and breach cards are kept in date order.

## Sourcing rules

1. **No source, no card.** Every card links at least one source that supports every fact on it.
2. **Primary sources first.** Prefer the vendor advisory, the CVE record, the paper, the standard or the organisation's own report.
3. **Mark secondary reporting.** If only press or vendor write-ups exist, use them, and end the source label with `*`.
4. **Attribute claims.** A figure from an AI lab or a vendor is that organisation's own claim. Say so on the card ("the vendor reports", "by its own figures") unless it was independently tested, in which case say who tested it.
5. **Read what you link.** Do not cite a source you have not read, and do not cite a search result or a summary of a source.
6. **Write in your own words.** Do not copy sentences from a source. Short names of risks and standards are fine.
7. **Dates and numbers must match the source.** If sources disagree, say so or leave the number out.
8. **Defence only.** Describe how an attack worked at the level a defender needs. No payloads, no step-by-step exploit instructions.

## Question-writing rules

1. **Correct option first in the data.** The game shuffles the options on screen.
2. **Exactly four distinct options.**
3. **Similar length.** The correct option must not stand out by being the longest or the most detailed. The validator prints how often the correct option is the longest across all questions. Chance would be about 25 percent, so keep it near or below that.
4. **Scenario style.** Put the reader in a situation from working life: a vendor claim, a design review, an alert at night, a team rule. Ask what they would do or what was missed. Do not ask for recall of a date, a CVE number or a list position.
5. **Plausible wrong options.** Each wrong option should be something a competent colleague might really suggest. No joke options, no "all of the above", no "none of the above".
6. **One clearly best answer**, supported by the card and its sources.
7. **An explanation is required.** `x` says in one or two sentences why the correct option is right. It should teach something even to a reader who answered correctly.
8. A reader who has read the card with care should be able to answer. A question must not depend on facts that are not on the card.

## Style rules

- Plain British English: organisation, defence, licence (noun), authorise.
- **No em dashes and no en dashes**, anywhere in the file. Use a comma, a colon, brackets or a new sentence. For ranges write "2025 to 2026".
- Short sentences. One idea per sentence.
- A card should take under a minute to read.
- Spell out an abbreviation the first time it appears on a card unless every security professional knows it.
- No hype words and no marketing language. State what happened and what to do.
- Inside the data, text is in double quotes. Escape a double quote inside text as `\"`.

## Run the validation script

You need Node 18 or later. There is nothing to install.

```
node tools/validate.mjs index.html
```

The script reads `U`, `DECKS` and `CARDS` out of `index.html` and fails if it finds:

- a duplicate card id,
- a card with an unknown deck key or an unknown source key,
- a card without a source,
- a source that no card uses,
- a question without exactly four distinct options,
- a question without an explanation,
- an em dash or an en dash anywhere in the file.

It also prints the number of decks, cards, questions and sources, a count for each deck, and how often the correct option is the longest of the four. It warns, without failing, when the options of one question differ a lot in length.

The same script runs on every push and pull request through GitHub Actions (`.github/workflows/validate.yml`). A pull request is only merged when it passes.

## Pull request checklist

- [ ] The validator passes.
- [ ] You opened `index.html` in a browser and read your card and answered your question there.
- [ ] Every fact on the card is supported by a linked source that you have read.
- [ ] Secondary sources are marked with `*`.
- [ ] No existing card id was changed or reused.
- [ ] If you added or removed cards, the counts in `README.md` are updated (the validator prints them). If a screen changed visibly, say so, so the images in `docs/` can be retaken.
- [ ] One card or one correction per pull request where possible, so each can be checked against its sources.

## Licence of contributions

By contributing you agree that your contribution is released under the project's licences as stated in the README: code under MIT and card text under CC BY 4.0.
