# Handoff

Branch `swarm/2026-12-25`, one commit per area, pushed after each. Nothing is
merged or deployed.

## What changed

- **Dependencies.** Astro 7.4.2 to 7.5.3, both Fontsource packages 5.3 to 6.0
  (major; the `/400` style imports still resolve, build and tests pass). `npm
  audit` had 1 critical and 2 high; `npm audit fix` cleared the critical, and an
  `overrides` entry moves svgo's `css-select` to 7.x and `css-what` to 8.x for
  the rest, since svgo 4.1.0 (latest) still asks for the vulnerable range. 0
  vulnerabilities now. svgo was run after the override and still optimises.
  No Dockerfile in this repo.
- **Performance.** Vite was inlining every font file under 4 KB into the
  stylesheet as base64. `assetsInlineLimit: 0` takes the render-blocking CSS
  from 65 KB to 23 KB (4.2 KB gzipped).
- **Security.** Static site, no server, no input beyond `localStorage`. The
  built page now carries a CSP meta tag (everything `'self'`, no inline, no
  `connect-src`, `object-src` and `base-uri` none) and a referrer policy. Only
  in the build, since Vite injects inline styles in dev. Test:
  `tests/third-party.test.js` checks every directive and that nothing is
  loosened. Verified in Chromium: no console errors with the policy on.
- **Bugs.**
  - A save with a bad entry in the middle was filtered, which slid later
    answers onto the wrong rounds. Now the good prefix is kept
    (`savedAnswers`, tested).
  - A tab left open past UTC midnight showed yesterday's hand forever. It
    reloads when it becomes visible on a new day, and the summary countdown
    reloads at midnight too.
  - The clipboard fallback put the share text in one line; it keeps its line
    breaks now.
- **UI.** The empty result plate under the commit bar is hidden until there is
  a result; "round 1 of 5" no longer wraps on desktop; the phone briefing no
  longer wraps its comparison one word per line or runs the first value into
  the second label; a rule separates the last round's note from the day total;
  mode buttons have `aria-pressed`; the result panel is `aria-live`.
  Checked at 390 px and 1280 px, no horizontal overflow.
- **Features.** The summary says when the next five arrive ("A new five in
  5h 12m") and shows the day streak once it is two or more. Both pure
  functions in `shared/orbit.js` with tests; the streak reads the existing
  per-day saves, no new storage.
- **Catalogue.** 99 to 159 entries (owner note: expand the pool). New
  category `crewed` (Vostok 1, Friendship 7, Gemini 11, Apollo 11's
  Columbia). Each new entry's derived period was checked against its published
  one (TESS 14 days, XMM-Newton 48 hours, MAVEN 4.5 hours, Swift-Tuttle 133
  years, and so on). New test: no two entries share a name, brief or note.
  Catalogue floor in the tests raised from 80 to 150.

## What failed and the fix

| What failed | Fix |
| :--- | :--- |
| `npm audit fix` could not clear `domutils`/`css-select` without downgrading Astro to 5 | `overrides` for svgo's `css-select ^7` and `css-what ^8` |
| A geostationary entry (GOES) would equal the `geostationary` landmark ring and hand out its own answer | Left out; no new entry sits exactly on a ring value |
| A NRHO lunar orbit (CAPSTONE) came out 20% off its real period, since Kepler does not fit a three-body orbit | Left out; Luna 10 instead |
| Moons like Himalia, Phoebe and Sycorax sit between 6 million km and 0.2 AU, which no frame covers | Left out; the frame test catches any that are added |
| Phone briefing still wraps to three lines on a long comparison ("3.9% of the Moon's width") | Accepted; a one-row-per-pair layout costs the dial height, as the existing comment says |

## Left for the owner

- **Deploying changes today's hand.** The deal shuffles the whole catalogue, so
  the day it ships, anyone who already played that day sees a different set of
  rounds against their saved answers. Ship just after UTC midnight, or accept
  one odd day.
- `frame-ancestors` (clickjacking) and `X-Content-Type-Options` can only be
  headers, so they belong in `deploy/orbitle.caddy`. Not edited, since that is
  the live Caddy config. Suggested lines inside the site block:
  `header Content-Security-Policy "frame-ancestors 'none'"` and
  `header X-Content-Type-Options nosniff`.
- `public/og-card.png` is 300 KB. It is only fetched by link previews, so it was
  left alone.
- Review and merge `swarm/2026-12-25`, then deploy when ready.

## Next session prompt

> In ~/Projects/Dailies/Orbitle, read HANDOFF.md. Check that
> `swarm/2026-12-25` was merged. If the owner approved it, add the two header
> lines from "Left for the owner" to `deploy/orbitle.caddy`. Then keep growing
> `shared/objects.js`: every entry needs a distance inside one frame (none
> between 6 million km and 0.2 AU), a brief under 90 characters with no number
> and unit in it, a note, and a width; run `npm test` after each batch, and
> check one derived period per new entry against its published value.
