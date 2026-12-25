// Shared by every page.
import { SHOP } from "./settings.js";
import { readBag } from "./order.js";

export const $ = (id) => document.getElementById(id);
export const money = (amount) => `${SHOP.currency} ${amount.toLocaleString("en")}`;
export const copy = (template) => $(template).content.firstElementChild.cloneNode(true);

// Abayas from the upload page are saved here, so they show up without publishing the website again.
const LATEST = `https://raw.githubusercontent.com/${SHOP.repository}/refs/heads/${SHOP.branch}/site/`;

export async function getProducts() {
  const read = async (address) => {
    const response = await fetch(address);
    if (!response.ok) throw new Error(`${address} answered ${response.status}`);
    return response.json();
  };
  const published = read("products.json");
  const latest = read(`${LATEST}products.json`).catch(() => published);
  // After one second, do not keep the customer waiting for the latest list.
  const patience = new Promise((done) => setTimeout(done, 1000)).then(() => published).catch(() => latest);
  try {
    return await Promise.race([latest, patience]);
  } catch (error) {
    $("problem").hidden = false;
    throw error;
  }
}

export function showPhoto(img, name) {
  const file = `images/${encodeURIComponent(name)}`;
  img.onerror = () => { // uploaded since the website was last published
    img.onerror = null;
    img.src = LATEST + file;
  };
  img.src = file;
}

export const productLink = (product) => `product.html?id=${encodeURIComponent(product.id)}`;

export function showCards(list, products) {
  $(list).replaceChildren(...products.map((product) => {
    const card = copy("card");
    card.querySelector("a").href = productLink(product);
    card.querySelector("img").alt = product.description;
    showPhoto(card.querySelector("img"), product.images[0]);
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
