# hanji-download

*[한국어](README.md) — the primary README. This is the translation.*

Download page for [hanji](https://github.com/hyojunguy/hanji) — a document
viewer and converter that keeps files on the machine they are already on.

Live at **https://hyojunguy.github.io/hanji-download/**

## Why this is a separate repository

The app repository holds a build. This one holds a page about the build, and the
two change on different clocks: a typo in an install instruction should not need
a version bump, and a release should not need a redeploy of a marketing site.
Keeping them apart also means GitHub Pages serves only what is meant to be
public, rather than whatever happens to be in the app's `dist/`.

## What is here

```
index.html          the page
assets/style.css    palette and type lifted from the app's own tokens
assets/app.js       release metadata, OS guess, install tabs, hero tilt
shots/              screenshots of the real app
```

No build step, no dependencies, no package.json. It is three files and some
images, and GitHub Pages serves the directory as it is.

## Cutting a new release

Edit the `RELEASE` object at the top of `assets/app.js` — version, filenames,
sizes — and push. Every download link and every size label on the page is
derived from it.

Sizes are written down rather than fetched from the GitHub API at load time. A
page whose argument is that the app makes no outbound requests should not make
one on every visit to find out how large a file is.

## Screenshots

Everything under `shots/` is the real application, captured against the
production build. The documents and images visible in them are synthetic
fixtures generated for the purpose — no real document, photograph or personal
file appears on this page.

To retake them, run the app's preview server and drive it with Playwright; the
capture script lives in the app repository's history rather than here, since it
needs the app's fixtures to run.

## Licence

MIT, matching the app.
