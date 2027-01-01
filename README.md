# AI Security Cards

**AI security cards for offline travel.**

This is a way to use your time productively, especially in places where you don't have internet. Maybe a flight. Instead of just killing your time, you can go through these cards and understand what happened in security throughout 2026, until 31st December.

117 short cards, each one linked to its source, and five questions a day. Free, no login, no tracking.

![Four phone screens from the game: the home screen with its decks and today's draw, a card about the EchoLeak incident, an answered question with its explanation and the lesson from the card, and a 5 out of 5 result screen](docs/hero.png)

**Play it on your phone:** open https://sahunarendra.github.io/ai-security-cards/ once while you are online, then add it to your home screen. In Safari tap Share, then Add to Home Screen. In Chrome open the menu and choose Install app. From then on it opens with no connection, for example on a flight, and your progress stays on the device.

**On a laptop:** use the same link, or download [`index.html`](index.html) and open it in any modern browser. That one file is the whole game. No account, no tracking, no build step. Keys 1 to 4 answer, Space flips and moves on.

<img src="docs/demo.gif" width="270" alt="Animated walk-through: the home screen, a face-down quiz card, the question, a correct answer with its explanation, the lesson from the card, the result screen, timeline mode and a card">

## Why I made it

I was on a flight. A couple of months back I had made a meditation app for travel, but I never published it. Then I thought, there are other productive things we can do on our flights, in our travel.

Obviously, that is family time. But if your kids are sleeping and you have time, the first best thing you can do is meditate, and the second best thing you can do is learn something. Offline.

## Who it is for

Anyone who is working in security and has to work on incidents. You have to be aware of what is happening in the cybersecurity field, so that you can act accordingly: the various types of attacks that are happening, and the various types of models that are coming in the market.

So it is mainly for cybersecurity people. If you are not in cyber you can always learn from it, although it might not be very useful for you.

## What is inside

Content version 2027.01e, app v0.11: 9 decks, 117 cards, 120 questions, 145 linked sources (24 marked as secondary reporting).

| Deck | Code | Cards | Questions |
| --- | --- | ---: | ---: |
| AI-driven incidents, 2025 to 2026 | AI-INC | 19 | 22 |
| AI cyber models of 2026 | MDL | 15 | 15 |
| AI attack frameworks | AOF | 12 | 12 |
| Breaches and supply chain, 2026 | BRC-26 | 9 | 9 |
| OWASP Agentic Top 10 | ASI | 12 | 12 |
| OWASP LLM Top 10 | LLM | 14 | 14 |
| MCP and AI supply chain | MCP | 11 | 11 |
| Defender's playbook | DEF | 18 | 18 |
| Post-quantum cryptography | PQC | 7 | 7 |

There are two kinds of card. Story cards cover an event in three short sections: what happened, how, and the lesson. Concept cards say what a risk or control is and what to do about it. Each card takes under a minute to read and links its sources.

## How a session goes

1. **Take today's draw.** Five questions, about three minutes. The draw is numbered (draw #1 was 31 December 2026) and is the same five questions for everyone on a given day, so colleagues can compare results. Finishing it keeps your streak.
2. **Read a deck.** Pick one of the nine decks and page through its cards. At the end you get a short round on that deck.
3. **Practise.** Eight mixed questions whenever you like.
4. **Try the timeline.** Put four dated events in order, earliest first, over three rounds.

| Face-down card | Timeline | Light theme |
| --- | --- | --- |
| <img src="docs/screenshot-quiz-face-down.png" width="230" alt="A face-down quiz card from the AI-INC deck with the hint Tap to flip, question 1 of 5"> | <img src="docs/screenshot-timeline.png" width="230" alt="Timeline mode after the reveal: four event titles numbered in the order tapped, each with its date"> | <img src="docs/screenshot-home-light.png" width="230" alt="The home screen in the light theme, showing today's draw and the deck grid"> |

More screenshots are in [`docs/`](docs/).

## Features

**Learning**

- Scenario questions with four options, shuffled each time, and an explanation plus the card's lesson after every answer.
- "Read the card, then come back": open the card behind a question in the middle of a round and return to where you were.
- Spaced review: questions you have answered come back at growing intervals, and a "Review due cards" button appears when any are due.
- A second try at the end of a round for questions you missed, plus a "Worth reading again" list.
- Source links on every card, with secondary reporting marked.

**Habit**

- A daily draw, a streak, and a grace day earned every seventh day that covers one missed day.
- XP, answer runs and six ranks from Reader to Principal.
- "Copy result" puts a round on the clipboard as text: draw number, coloured squares, the first card you missed and your streak.

**Comfort**

- Dark and light themes. The first visit follows your device setting.
- Keyboard play on a laptop: 1 to 4 answer, Space flips and moves on, arrow keys page through a deck, Esc goes back.
- A wider layout on tablets and desktops.
- Optional sound, synthesised on the device with no audio files. It is off until you switch it on.
- Respects the reduced motion setting of your device.

**Privacy**

- Progress is saved in the browser's local storage on your device. Nothing is sent anywhere, and the page loads no third-party scripts or fonts.

## How the content is sourced

- Every card is written from the sources it links, in the author's own words. A card without a source is not accepted, and the validation script enforces this.
- Primary sources come first: the vendor advisory, the paper, the standard, the organisation's own report.
- Where only press or vendor write-ups exist, the source is marked as secondary reporting. In the data, a source label that ends in `*` is secondary. 24 of the 145 sources are marked this way.
- Figures quoted from an AI lab or a vendor are that organisation's own claims unless a card says they were independently tested.
- The content version and the date it was last checked against the sources are shown under "About and sources" in the game.

## Report an error

Accuracy is the point of the project. If a card is wrong, out of date or unclear:

1. Note the card code shown at the top of the card, such as `AI-INC · I01`.
2. [Open an issue](https://github.com/SahuNarendra/ai-security-cards/issues/new/choose) with the **Card correction** form.
3. Include a link that supports the correction.

Card ids never change, so a report stays valid across versions.

## Contribute a card

You do not need to write code to propose a card.

- **No code:** open an issue with the **New card** form. It asks for the text, the sources and one scenario question.
- **Pull request:** add the card to `CARDS` in `index.html`, add any new source to `U`, and run the validator. [CONTRIBUTING.md](CONTRIBUTING.md) has the schema, a worked example and the writing rules.

```
node tools/validate.mjs index.html
```

The validator needs Node 18 or later and has no dependencies. The same check runs on every push and pull request.

## Repository layout

```
index.html              the whole game: HTML, CSS, JavaScript and card data
tools/validate.mjs      content checks, no dependencies
manifest.webmanifest    web app manifest
sw.js                   service worker for offline caching when served over HTTPS
icons/                  app icons, 192 and 512 pixels
docs/                   screenshots used in this README
.github/                issue forms and the validation workflow
```

## How it was made

The cards, questions and code were written with AI assistance (Claude) under the author's direction, and went through several rounds of AI review for accuracy, design, sound and code quality. Cards were checked against their linked sources during those reviews, though not every card was re-checked in every round. No independent human expert has reviewed the full set yet, so corrections are welcome: see "Report an error".

## Roadmap

None of this is promised by a date.

- Test installing to a home screen on real phones. Offline use after a first visit has been checked in Chrome with phone-sized screens, but not yet on real iOS and Android devices.
- More cards from practitioner review, starting with further defensive cards.
- Keep the 2026 decks current and start a deck for 2027 events.
- Export and import of progress, so it can move between devices.

## Disclaimer

AI Security Cards is a personal project by Narendra Sahu. Views are the author's own and do not represent any employer or client.

It is not affiliated with or endorsed by OWASP, MITRE or any company named on a card. Names of products, companies and frameworks belong to their owners and are used only to describe events and published guidance.

Cards describe attacks for defence and learning only. They contain no working exploit steps. The content is a study aid, not professional advice. Check the linked sources before you rely on any detail.

## Licence

- Code (`index.html` outside the card data, `tools/`, `sw.js`, the workflow): MIT.
- Card text, questions, explanations and the images under `docs/`: Creative Commons Attribution 4.0 International (CC BY 4.0).

If you reuse the cards, credit "AI Security Cards by Narendra Sahu" and link to this repository.

## Author

[Narendra Sahu](https://www.linkedin.com/in/nscyb/). This is a personal project. Views are my own and do not represent any employer or client.

To cite the project, see [CITATION.cff](CITATION.cff).
