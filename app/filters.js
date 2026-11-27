// Pure deal logic: discount math, filtering and sorting. No DOM here, so the
// same rules can be tested without a browser.

export function discountOf(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savedOf(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

export function money(amount) {
  return "$" + amount.toFixed(2).replace(/\.00$/, "");
}

export function matchesQuery(deal, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [deal.title, deal.store, deal.category, deal.blurb].join(" ").toLowerCase();
  return q.split(/\s+/).every((word) => haystack.includes(word));
}

// criteria: { query, category, store, minOff, onlyNewLows } — "All" means no filter.
export function filterDeals(all, criteria) {
  return all.filter((deal) => {
    if (!matchesQuery(deal, criteria.query || "")) return false;
    if (criteria.category && criteria.category !== "All" && deal.category !== criteria.category) return false;
    if (criteria.store && criteria.store !== "All" && deal.store !== criteria.store) return false;
    if (criteria.minOff && discountOf(deal) < criteria.minOff) return false;
    if (criteria.onlyNewLows && deal.verdict !== "new-low") return false;
    return true;
  });
}

// sort keys: "discount" (biggest cut first), "saving" (most dollars saved),
// "price-low", "price-high", "verdict" (new lows first, then strong).
const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2, modest: 3 };

export function sortDeals(list, key) {
  const copy = [...list];
  switch (key) {
    case "discount":
      return copy.sort((a, b) => discountOf(b) - discountOf(a) || a.price - b.price);
    case "saving":
      return copy.sort((a, b) => savedOf(b) - savedOf(a));
    case "price-low":
      return copy.sort((a, b) => a.price - b.price);
    case "price-high":
      return copy.sort((a, b) => b.price - a.price);
    case "verdict":
      return copy.sort((a, b) => VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] || discountOf(b) - discountOf(a));
    default:
      return copy;
  }
}

export function bestDealPerCategory(all) {
  const best = {};
  for (const deal of all) {
    const current = best[deal.category];
    if (!current || discountOf(deal) > discountOf(current)) best[deal.category] = deal;
  }
  return best;
}

export function checkedLabel(iso) {
  const date = new Date(iso);
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const pad = (n) => String(n).padStart(2, "0");
  return `${days[date.getUTCDay()]} ${date.getUTCDate()} ${months[date.getUTCMonth()]} ${date.getUTCFullYear()}, ${pad(date.getUTCHours())}:${pad(date.getUTCMinutes())} UTC`;
}
