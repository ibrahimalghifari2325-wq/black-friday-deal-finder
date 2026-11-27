# Bargain Beacon — real Black Friday deals, checked today

[![make.fun](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/ibrahimalghifari2325-wq/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/ibrahimalghifari2325-wq/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

A deal finder for Black Friday 2026: **40 real deals at 13 stores in 18 categories**, each with a product, a store, a store link, a sale price, a usual price, a discount, a check time and a source — and an honest "is it really a deal" verdict with the evidence.

Every price was read on Friday 27 November 2026, 13:45 WIB, from the named store's own Black Friday release or a deals source that names the store (Slickdeals, Dealboja, 9to5Toys, New York Post, USA Today, Topsave, PhillyVoice, BeeBulletin). Nothing on the board is invented.

## What it does

- **Search that works** — type "nintendo", "tv" or "lego" and the board narrows live.
- **Filters** — category chips, store picker, minimum discount (any / 20%+ / 40%+ / 50%+).
- **Sorting** — best discount, biggest saving, or lowest price first.
- **Same product, two stores** — the MacBook Air M5, the Switch 2 bundle and the PS5 DualSense were each found at two stores; the board shows both prices and marks the cheaper one.
- **An honest verdict on every deal** — Strong price (20 deals), Good deal (17), Routine sale (2) and one Inflated sale (the Harman Kardon speaker: 80% off a list price it rarely sells at — the board says so).
- **Detail pages** — hash routes (`#/deal/<id>`) with the full facts, the verdict evidence and the cross-store comparison table.
- **Phone layout** — the same board, one column, at 390px.

## How it is built

Plain static files, no build step, no framework, no network loads:

- `app/index.html` — the page shell
- `app/style.css` — the design (ink navy, signal amber, paper)
- `app/deals.js` — the 40 checked deals and the verdict rules
- `app/views.js` — the shared card, verdict and price renderers
- `app/app.js` — search, filters, sorting and the router
- `app/detail.js` — the deal page, the comparison page and "How we check"

Serve it with `node serve.ts` and open http://localhost:8080. `main.ts` copies `app/` and `screenshots/` to `/output` and writes `dossier.json`.

## Screenshots

1. `1-deals.jpg` — the board, best discount first (desktop)
2. `2-search.jpg` — search "nintendo" in use (desktop)
3. `3-deal-phone.jpg` — the board on a phone (390×844)
4. `4-detail.jpg` — the MacBook Air M5 deal page with the cross-store comparison (desktop)
