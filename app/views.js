// views.js — the shared renderers: one deal card, one verdict box, one price
// block. Both the list page (app.js) and the detail page (detail.js) use
// these, so a card looks the same everywhere.

import { VERDICTS, discountPct, savings, fmt } from "./deals.js";

export function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function verdictBox(d) {
  const v = VERDICTS[d.verdict];
  return `<div class="verdict ${d.verdict}"><b>${v.label}</b>${esc(d.evidence)}</div>`;
}

export function priceBlock(d, big) {
  return `<div class="prices">
    <span class="price">${fmt(d.price)}</span>
    <span class="was">was ${fmt(d.was)}</span>
    <span class="off">−${discountPct(d)}%</span>
    <span class="save">save ${fmt(savings(d))}</span>
  </div>`;
}

export function compareLine(d) {
  if (!d.compare || d.compare.length === 0) return "";
  const c = d.compare[0];
  const cheaper = c.price < d.price ? c : null;
  const same = c.price === d.price;
  const text = cheaper
    ? `Also at <b>${esc(c.store)}</b> for <b>${fmt(c.price)}</b> — ${fmt(d.price - c.price)} cheaper there.`
    : same
      ? `Also at <b>${esc(c.store)}</b> for the same ${fmt(c.price)} — buy from whichever store you trust.`
      : `Also at <b>${esc(c.store)}</b> for ${fmt(c.price)} — this store is cheaper by ${fmt(c.price - d.price)}.`;
  return `<div class="compare-line">Compare: ${text}</div>`;
}

export function cardHtml(d) {
  return `<article class="card">
    <div class="meta"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.category)}</span></div>
    <h2><a href="#/deal/${d.id}">${esc(d.title)}</a></h2>
    ${priceBlock(d)}
    ${verdictBox(d)}
    ${compareLine(d)}
    <p class="source">Checked 27 Nov 2026, 13:25 WIB · Source: ${esc(d.source)}</p>
    <div class="actions">
      <a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
      <a class="details-link" href="#/deal/${d.id}">Details</a>
    </div>
  </article>`;
}
