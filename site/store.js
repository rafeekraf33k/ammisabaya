// Shared by every page.
import { SHOP } from "./settings.js";
import { readBag } from "./order.js";

export const $ = (id) => document.getElementById(id);
export const money = (amount) => `${SHOP.currency} ${amount.toLocaleString("en")}`;
export const copy = (template) => $(template).content.firstElementChild.cloneNode(true);

export const photo = (name) => `images/${encodeURIComponent(name)}`;

export async function getProducts() {
  try {
    const response = await fetch("products.json");
    if (!response.ok) throw new Error(`products.json answered ${response.status}`);
    return await response.json();
  } catch (error) {
    $("problem").hidden = false;
    throw error;
  }
}

export const productLink = (product) => `product.html?id=${encodeURIComponent(product.id)}`;

export function showCards(list, products) {
  $(list).replaceChildren(...products.map((product) => {
    const card = copy("card");
    card.querySelector("a").href = productLink(product);
    card.querySelector("img").alt = product.description;
    card.querySelector("img").src = photo(product.images[0]);
    card.querySelector(".name").textContent = product.name;
    card.querySelector(".price").textContent = product.sizes.length ? money(product.price) : "Sold out";
    return card;
  }));
}

// The bag

export function loadBag(isSold = () => true) {
  let saved = null;
  try { saved = localStorage.getItem("bag"); } catch {} // blocked by the browser: start empty
  return readBag(saved, isSold);
}

// Says whether it worked: some browsers and private windows do not let a website save anything.
export function saveBag(bag) {
  try {
    localStorage.setItem("bag", JSON.stringify(bag));
  } catch {
    alert("Your browser is not letting this shop remember your bag. Allow this website to save data, or order from us on WhatsApp.");
    return false;
  }
  showCount(bag);
  return true;
}

function showCount(bag) {
  $("bag-count").textContent = bag.reduce((sum, item) => sum + item.quantity, 0);
}

showCount(loadBag());
addEventListener("storage", () => showCount(loadBag())); // changed in another tab

$("menu-button").addEventListener("click", (e) => {
  const open = e.currentTarget.getAttribute("aria-expanded") === "true";
  e.currentTarget.setAttribute("aria-expanded", !open);
});
