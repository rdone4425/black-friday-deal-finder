// Rendering and interaction for the deal board: the grid, the filter bar,
// the sort control and the per-deal detail view reached on #/deal/<id>.

import { deals, CATEGORIES, STORES, VERDICT_LABELS, CHECKED_DAY } from "./data.js";
import { discountOf, savedOf, money, filterDeals, sortDeals, checkedLabel } from "./filters.js";

const grid = document.getElementById("deal-grid");
const countLine = document.getElementById("result-count");
const searchBox = document.getElementById("search");
const categoryRow = document.getElementById("category-chips");
const storeSelect = document.getElementById("store-filter");
const offSelect = document.getElementById("off-filter");
const sortSelect = document.getElementById("sort");
const newLowsToggle = document.getElementById("new-lows-only");
const detail = document.getElementById("detail");
const listView = document.getElementById("list-view");

const state = { query: "", category: "All", store: "All", minOff: 0, sort: "discount", onlyNewLows: false };

function verdictChip(deal) {
  return `<span class="verdict verdict-${deal.verdict}">${VERDICT_LABELS[deal.verdict]}</span>`;
}

function dealCard(deal) {
  const off = discountOf(deal);
  return `<article class="card">
    <div class="card-top">
      <span class="store">${deal.store}</span>
      <span class="off">−${off}%</span>
    </div>
    <h3><a href="#/deal/${deal.id}">${deal.title}</a></h3>
    <p class="blurb">${deal.blurb}</p>
    <div class="prices">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="save">save ${money(savedOf(deal))}</span>
    </div>
    <div class="card-foot">
      ${verdictChip(deal)}
      <a class="store-link" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} →</a>
    </div>
    <p class="checked">Checked ${checkedLabel(deal.checked)}</p>
  </article>`;
}

function renderGrid() {
  const found = sortDeals(filterDeals(deals, state), state.sort);
  grid.innerHTML = found.length
    ? found.map(dealCard).join("")
    : `<p class="empty">No deals match that search. Try a different word, store or discount.</p>`;
  const total = deals.length;
  const newLows = deals.filter((d) => d.verdict === "new-low").length;
  countLine.textContent = found.length === total && !state.onlyNewLows
    ? `Showing all ${total} deals, checked ${CHECKED_DAY} — ${newLows} of them at new lows.`
    : `Showing ${found.length} of ${total} deals${state.onlyNewLows ? ` (${newLows} new lows on the board)` : ""}.`;
}

function renderChips() {
  categoryRow.innerHTML = CATEGORIES.map((cat) =>
    `<button type="button" class="chip${state.category === cat ? " active" : ""}" data-category="${cat}">${cat}</button>`
  ).join("");
}

function renderDetail(id) {
  const deal = deals.find((d) => d.id === id);
  if (!deal) {
    listView.hidden = false;
    detail.hidden = true;
    detail.innerHTML = "";
    return;
  }
  const off = discountOf(deal);
  listView.hidden = true;
  detail.hidden = false;
  detail.innerHTML = `<article class="detail-card">
    <p><a class="back" href="#/">← All deals</a></p>
    <div class="card-top">
      <span class="store">${deal.store}</span>
      <span class="category-tag">${deal.category}</span>
      <span class="off">−${off}%</span>
    </div>
    <h2>${deal.title}</h2>
    <p class="blurb">${deal.blurb}</p>
    <div class="prices big">
      <span class="price">${money(deal.price)}</span>
      <span class="was">${money(deal.was)}</span>
      <span class="save">you save ${money(savedOf(deal))} (${off}% off)</span>
    </div>
    <div class="verdict-box verdict-${deal.verdict}">
      <strong>${VERDICT_LABELS[deal.verdict]}.</strong> ${deal.verdictNote}
    </div>
    <dl class="facts">
      <div><dt>Store</dt><dd>${deal.store}</dd></div>
      <div><dt>Checked</dt><dd>${checkedLabel(deal.checked)}</dd></div>
      <div><dt>Price source</dt><dd>${deal.source}</dd></div>
    </dl>
    <p><a class="store-link big-link" href="${deal.url}" target="_blank" rel="noopener">Buy at ${deal.store} →</a></p>
    <p class="fine">Prices change fast on Black Friday — confirm the price on the store page before you buy.</p>
  </article>`;
  window.scrollTo(0, 0);
}

function route() {
  const match = location.hash.match(/^#\/deal\/([\w-]+)$/);
  if (match) renderDetail(match[1]);
  else {
    listView.hidden = false;
    detail.hidden = true;
    detail.innerHTML = "";
  }
}

function buildStoreOptions() {
  storeSelect.innerHTML = STORES.map((s) => `<option${s === "All" ? " selected" : ""}>${s}</option>`).join("");
}

searchBox.addEventListener("input", () => { state.query = searchBox.value; renderGrid(); });
categoryRow.addEventListener("click", (event) => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  state.category = button.dataset.category;
  renderChips();
  renderGrid();
});
storeSelect.addEventListener("change", () => { state.store = storeSelect.value; renderGrid(); });
offSelect.addEventListener("change", () => { state.minOff = Number(offSelect.value); renderGrid(); });
sortSelect.addEventListener("change", () => { state.sort = sortSelect.value; renderGrid(); });
newLowsToggle.addEventListener("change", () => { state.onlyNewLows = newLowsToggle.checked; renderGrid(); });
window.addEventListener("hashchange", route);

buildStoreOptions();
renderChips();
renderGrid();
route();
