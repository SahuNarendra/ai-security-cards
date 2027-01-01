# Security

## What this project is

AI Security Cards is a static web page. It has no backend, no accounts, no analytics and no third-party scripts. Progress is kept in the browser's local storage on your device and is never sent anywhere. The only network requests are the ones your browser makes when you tap a source link on a card.

The optional service worker (`sw.js`) caches the project's own files so the game opens offline. It does not handle requests to other sites.

## What counts as a security issue here

- A way to make the page run script from card data, a saved progress record or a URL.
- A source link that points somewhere harmful or has been taken over.
- A problem in `sw.js`, the validation script or the GitHub Actions workflow.

A factual error on a card is not a security issue. Please use the "Card correction" issue form for that.

## How to report

If the repository's Security tab offers "Report a vulnerability", please use it, so the report stays private until it is fixed.

If that option is not shown, open a normal issue that says you have a security report and gives no technical detail. The maintainer will arrange a private way to receive it.

This is a personal project maintained in spare time. Reports are read and answered on a best-effort basis.

## Supported versions

Only the latest version on the default branch is maintained.
