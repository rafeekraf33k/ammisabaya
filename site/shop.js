import { $, getProducts, showCards } from "./store.js";

const address = new URLSearchParams(location.search);
const collection = address.get("collection");
const search = (address.get("q") ?? "").trim();

if (collection) $("title").textContent = `${collection} abayas`;
if (search) $("title").textContent = `Results for “${search}”`;
document.title = `${$("title").textContent} - Ammi's Abaya`;
for (const link of $("styles").children) {
  const isCurrent = new URL(link.href).searchParams.get("collection") === collection && !search;
  if (isCurrent) link.setAttribute("aria-current", "page");
  else link.removeAttribute("aria-current");
}

const words = search.toLowerCase().split(/\s+/);
const products = await getProducts();
const found = products.filter((product) => {
  const text = [product.name, product.description, ...product.collections].join(" ").toLowerCase();
  return (!collection || product.collections.includes(collection)) && words.every((word) => text.includes(word));
});
const orders = {
  new: () => 0, // the newest abaya is first in the list
  low: (a, b) => a.price - b.price,
  high: (a, b) => b.price - a.price,
};

function show() {
  showCards("grid", [...found].sort(orders[$("sort").value]));
}

$("sort").value = address.get("sort") in orders ? address.get("sort") : "new";
$("sort").addEventListener("change", () => {
  address.set("sort", $("sort").value);
  history.replaceState(null, "", `?${address}`);
  show();
});
$("count").textContent = found.length === 1 ? "1 abaya" : `${found.length} abayas`;
$("nothing").hidden = found.length > 0;
show();
