// detail.js — the single-deal page, the cross-store comparison page and the
// "How we check" page. Rendered by the router in app.js.

import { deals, VERDICTS, discountPct, savings, fmt } from "./deals.js";
import { esc, verdictBox, priceBlock } from "./views.js";

export function renderDetail(id) {
  const d = deals.find((x) => x.id === id);
  if (!d) {
    return `<div class="page"><h1>Deal not found</h1>
      <p>That deal is not on the board. <a href="#/">Back to all deals</a>.</p></div>`;
  }
  const rows = [{ store: d.store, price: d.price, url: d.url, here: true }]
    .concat((d.compare || []).map((c) => ({ store: c.store, price: c.price, url: c.url, here: false })));
  const cheapest = Math.min(...rows.map((r) => r.price));
  const compareTable = rows.length > 1
    ? `<h2>Same product, compared</h2>
      <table class="compare-table">
        <tr><th>Store</th><th>Price</th><th></th></tr>
        ${rows.map((r) => `<tr>
          <td>${esc(r.store)}${r.here ? " (this deal)" : ""}</td>
          <td class="${r.price === cheapest ? "cheapest" : ""}">${fmt(r.price)}${r.price === cheapest ? " — cheapest" : ""}</td>
          <td><a href="${esc(r.url)}" target="_blank" rel="noopener">View ↗</a></td>
        </tr>`).join("")}
      </table>
      <p>Same product, same check day. The cheapest place to buy it is marked.</p>`
    : `<h2>Same product, compared</h2>
      <p>We only found this product at one store today. If another store lists it cheaper, the board will add it.</p>`;
  return `<div class="detail">
    <a class="back" href="#/">← All deals</a>
    <div class="meta"><span class="store">${esc(d.store)}</span><span class="cat">${esc(d.category)}</span></div>
    <h1>${esc(d.title)}</h1>
    ${priceBlock(d)}
    ${verdictBox(d)}
    <div class="facts">
      <p><b>Store</b> ${esc(d.store)}</p>
      <p><b>Category</b> ${esc(d.category)}</p>
      <p><b>Sale price</b> ${fmt(d.price)} &nbsp;·&nbsp; <b>Usual price</b> ${fmt(d.was)} &nbsp;·&nbsp; <b>Discount</b> −${discountPct(d)}% &nbsp;·&nbsp; <b>You save</b> ${fmt(savings(d))}</p>
      <p><b>Checked</b> 27 Nov 2026, 13:45 WIB (06:45 UTC)</p>
      <p><b>Source</b> ${esc(d.source)}</p>
    </div>
    ${compareTable}
    <div class="actions">
      <a class="btn" href="${esc(d.url)}" target="_blank" rel="noopener">View at ${esc(d.store)} ↗</a>
    </div>
    <p class="source">Prices move fast on Black Friday — check the store link before you buy.</p>
  </div>`;
}

export function renderComparePage() {
  const groups = deals.filter((d) => d.compare && d.compare.length > 0);
  const seen = new Set();
  const pairs = [];
  for (const d of groups) {
    const key = [d.title, ...d.compare.map((c) => c.store)].sort().join("|");
    if (seen.has(key)) continue;
    seen.add(key);
    pairs.push(d);
  }
  const rows = pairs.map((d) => {
    const all = [{ store: d.store, price: d.price, url: d.url }]
      .concat(d.compare.map((c) => ({ store: c.store, price: c.price, url: c.url })));
    const cheapest = Math.min(...all.map((r) => r.price));
    return `<tr>
      <td><a href="#/deal/${d.id}">${esc(d.title)}</a></td>
      ${all.map((r) => `<td class="${r.price === cheapest ? "cheapest" : ""}">${esc(r.store)}: ${fmt(r.price)}</td>`).join("")}
    </tr>`;
  }).join("");
  return `<div class="page">
    <h1>Same product, two stores</h1>
    <p>Three products on this board were found at two stores each. The cheapest place to buy each one is marked. Buying the same thing twice costs nothing extra — checking twice can save real money.</p>
    <table class="compare-table">
      <tr><th>Product</th><th>Store A</th><th>Store B</th></tr>
      ${rows}
    </table>
    <p><a href="#/">← Back to all deals</a></p>
  </div>`;
}

export function renderHowPage() {
  const legend = Object.entries(VERDICTS).map(([key, v]) => `
    <div class="verdict ${key}"><b>${v.label}</b>${v.hint}</div>`).join("");
  return `<div class="page">
    <h1>How we check</h1>
    <p><b>Today is Black Friday, 27 November 2026.</b> Every deal on this board was read today, 27 Nov 2026, 13:45 WIB (06:45 UTC), from the named store's own Black Friday release or from a deals source that names the store — Slickdeals, Dealboja, 9to5Toys, the New York Post, USA Today, Topsave, PhillyVoice and BeeBulletin. Each deal card shows where its price was read.</p>
    <p><b>We never invent a product, a store, a price or a link.</b> If a price had no named store or no usual price to compare against, it did not make the board. Prices move fast on Black Friday, so check the store link before you buy.</p>
    <p><b>Every deal carries a verdict</b> — the "is it really a deal" signal:</p>
    <div class="legend">${legend}</div>
    <p><b>How the verdict is decided:</b> the discount is always computed from the sale price and the usual price shown on the card, so the numbers add up. "Strong price" means 40% or more off, or a big dollar saving. "Routine sale" means a real price with a small cut. "Inflated sale" means the percentage is mostly a high list price — the sale price stands on its own.</p>
    <p><b>Same product, two stores:</b> where the same product was found at two stores, both prices are shown and the cheaper one is marked. Three products on this board have a second store.</p>
    <p><a href="#/">← Back to all deals</a></p>
  </div>`;
}
