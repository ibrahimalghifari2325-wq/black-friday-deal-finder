// app.js — Bargain Beacon's list page: search, filters, sorting and the
// router. No network requests: the deals are data in deals.js, and every
// script, style and image on this page is a file in this folder.

import { deals, CATEGORIES, STORES, discountPct, savings, fmt } from "./deals.js";
import { cardHtml } from "./views.js";
import { renderDetail, renderComparePage, renderHowPage } from "./detail.js";

const view = document.getElementById("view");

const state = {
  q: "",
  category: "All",
  store: "All",
  minOff: 0,
  sort: "discount", // discount | saving | price
};

const SORTS = {
  discount: { label: "Best discount first", fn: (a, b) => discountPct(b) - discountPct(a) || savings(b) - savings(a) },
  saving: { label: "Biggest saving first", fn: (a, b) => savings(b) - savings(a) },
  price: { label: "Lowest price first", fn: (a, b) => a.price - b.price },
};

// Shareable filtered views: ?q=, ?cat=, ?store=, ?minoff=, ?sort= set the
// initial state, so a filtered board can be linked to.
const params = new URLSearchParams(location.search);
if (params.get("q")) state.q = params.get("q");
if (params.get("cat") && (params.get("cat") === "All" || CATEGORIES.includes(params.get("cat")))) state.category = params.get("cat");
if (params.get("store") && (params.get("store") === "All" || STORES.includes(params.get("store")))) state.store = params.get("store");
if (params.get("minoff") && ["0", "20", "40", "50"].includes(params.get("minoff"))) state.minOff = Number(params.get("minoff"));
if (params.get("sort") && SORTS[params.get("sort")]) state.sort = params.get("sort");

function applyFilters(list) {
  const q = state.q.trim().toLowerCase();
  return list
    .filter((d) => (state.category === "All" ? true : d.category === state.category))
    .filter((d) => (state.store === "All" ? true : d.store === state.store))
    .filter((d) => discountPct(d) >= state.minOff)
    .filter((d) =>
      q === "" ? true : (d.title + " " + d.store + " " + d.category).toLowerCase().includes(q),
    )
    .sort(SORTS[state.sort].fn);
}

function toolbarHtml() {
  const chips = ["All", ...CATEGORIES].map((c) =>
    `<button class="chip${state.category === c ? " on" : ""}" data-cat="${c}">${c}</button>`,
  ).join("");
  const storeOpts = ["All", ...STORES].map((s) =>
    `<option value="${s}"${state.store === s ? " selected" : ""}>${s === "All" ? "All stores" : s}</option>`,
  ).join("");
  const sortOpts = Object.entries(SORTS).map(([k, v]) =>
    `<option value="${k}"${state.sort === k ? " selected" : ""}>${v.label}</option>`,
  ).join("");
  return `<div class="toolbar"><div class="toolbar-inner">
    <input class="search" id="q" type="search" placeholder="Search deals — try “nintendo”, “tv” or “lego”…" value="${state.q.replaceAll('"', "&quot;")}" aria-label="Search deals">
    <select id="store" aria-label="Filter by store">${storeOpts}</select>
    <select id="minoff" aria-label="Minimum discount">
      <option value="0"${state.minOff === 0 ? " selected" : ""}>Any discount</option>
      <option value="20"${state.minOff === 20 ? " selected" : ""}>20% off or more</option>
      <option value="40"${state.minOff === 40 ? " selected" : ""}>40% off or more</option>
      <option value="50"${state.minOff === 50 ? " selected" : ""}>50% off or more</option>
    </select>
    <select id="sort" aria-label="Sort deals">${sortOpts}</select>
    <div class="chips" role="group" aria-label="Filter by category">${chips}</div>
  </div></div>`;
}

function listHtml() {
  const filtered = applyFilters(deals);
  const strong = deals.filter((d) => d.verdict === "strong").length;
  const stats = `<div class="statsbar"><p><strong>${deals.length} deals</strong> · ${STORES.length} stores · ${CATEGORIES.length} categories · <strong>${strong} strong prices</strong> · all checked today, 27 Nov 2026, 13:25 WIB</p></div>`;
  const count = `<p class="countline">Showing ${filtered.length} of ${deals.length} deals — sorted: ${SORTS[state.sort].label.toLowerCase()}.</p>`;
  if (filtered.length === 0) {
    return `${toolbarHtml()}${stats}<div class="empty"><b>No deals match.</b> Try a different search or clear a filter — the board has ${deals.length} deals across ${CATEGORIES.length} categories.</div>`;
  }
  return `${toolbarHtml()}${stats}${count}<div class="grid">${filtered.map(cardHtml).join("")}</div>`;
}

function wireToolbar() {
  const q = document.getElementById("q");
  if (q) {
    q.addEventListener("input", () => { state.q = q.value; rerenderListOnly(); });
    q.addEventListener("keydown", (e) => { if (e.key === "Enter") e.preventDefault(); });
  }
  const store = document.getElementById("store");
  if (store) store.addEventListener("change", () => { state.store = store.value; render(); });
  const minoff = document.getElementById("minoff");
  if (minoff) minoff.addEventListener("change", () => { state.minOff = Number(minoff.value); render(); });
  const sort = document.getElementById("sort");
  if (sort) sort.addEventListener("change", () => { state.sort = sort.value; render(); });
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => { state.category = chip.dataset.cat; render(); });
  });
}

function rerenderListOnly() {
  // Typing in search re-renders the list without rebuilding the toolbar,
  // so the input keeps focus.
  const filtered = applyFilters(deals);
  const grid = document.querySelector(".grid");
  const count = document.querySelector(".countline");
  const empty = document.querySelector(".empty");
  if (count) count.textContent = `Showing ${filtered.length} of ${deals.length} deals — sorted: ${SORTS[state.sort].label.toLowerCase()}.`;
  if (filtered.length === 0) {
    if (grid) grid.remove();
    if (!empty) {
      view.insertAdjacentHTML("beforeend",
        `<div class="empty"><b>No deals match.</b> Try a different search or clear a filter — the board has ${deals.length} deals across ${CATEGORIES.length} categories.</div>`);
    }
  } else {
    if (empty) empty.remove();
    if (grid) {
      grid.outerHTML = `<div class="grid">${filtered.map(cardHtml).join("")}</div>`;
    } else {
      view.insertAdjacentHTML("beforeend", `<div class="grid">${filtered.map(cardHtml).join("")}</div>`);
    }
  }
}

function render() {
  const hash = location.hash || "#/";
  document.querySelectorAll(".topnav a").forEach((a) => {
    const nav = a.dataset.nav;
    a.classList.toggle("active",
      (nav === "all" && hash === "#/") ||
      (nav === "best" && hash === "#/best") ||
      (nav === "compare" && hash === "#/compare") ||
      (nav === "how" && hash === "#/how"));
  });
  if (hash === "#/best") {
    state.sort = "discount";
    view.innerHTML = listHtml();
    wireToolbar();
    const sort = document.getElementById("sort");
    if (sort) sort.value = "discount";
  } else if (hash.startsWith("#/deal/")) {
    view.innerHTML = renderDetail(hash.slice("#/deal/".length));
  } else if (hash === "#/compare") {
    view.innerHTML = renderComparePage();
  } else if (hash === "#/how") {
    view.innerHTML = renderHowPage();
  } else {
    view.innerHTML = listHtml();
    wireToolbar();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
