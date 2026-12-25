import { SHOP } from "./settings.js";
import { MAX_QUANTITY, orderText, whatsappLink } from "./order.js";
import { $, copy, getProducts, loadBag, money, productLink, saveBag, showPhoto } from "./store.js";

const products = await getProducts();
const find = (id) => products.find((product) => product.id === id);
const isSold = (item) => find(item.id)?.sizes.includes(item.size);
const priceOf = (item) => find(item.id).price * item.quantity;

let bag = [];
const form = $("checkout");
const { address } = form.elements;

// Shows one part of the page: "empty", "checkout" or "sent".
function show(part, message = "") {
  for (const id of ["empty", "checkout", "sent"]) $(id).hidden = id !== part;
  $("message").textContent = message;
}

function open() {
  const saved = loadBag();
  bag = loadBag(isSold);
  if (bag.length < saved.length) saveBag(bag);
  const removed = bag.length < saved.length ? "Something in your bag is no longer available, so we took it out." : "";
  showItems();
  if (bag.length) show("checkout", removed);
  else show("empty", removed || "Your bag is empty.");
}

function showItems() {
  $("items").replaceChildren(...bag.map((item) => {
    const product = find(item.id);
    const row = copy("row");
    for (const link of row.querySelectorAll("a")) link.href = productLink(product);
    row.querySelector("a").setAttribute("aria-label", `See ${product.name}`);
    showPhoto(row.querySelector("img"), product.images[0]);
    row.querySelector(".name").textContent = product.name;
    row.querySelector(".size").textContent = `Size ${item.size}`;

    const quantity = row.querySelector("input");
    quantity.max = MAX_QUANTITY;
    quantity.value = item.quantity;
    quantity.addEventListener("input", () => {
      if (!quantity.validity.valid) return;
      item.quantity = quantity.valueAsNumber;
      saveBag(bag);
      showPrices();
    });

    const remove = row.querySelector("button");
    remove.setAttribute("aria-label", `Remove ${product.name}, size ${item.size}`);
    remove.addEventListener("click", () => {
      saveBag(bag.filter((other) => other !== item));
      open();
      $("title").focus();
    });
    return row;
  }));
  showPrices();
}

function showPrices() {
  [...$("items").children].forEach((row, i) => {
    row.querySelector(".price").textContent = money(priceOf(bag[i]));
  });
  $("total").textContent = money(bag.reduce((sum, item) => sum + priceOf(item), 0));
}

address.addEventListener("input", () => {
  address.setCustomValidity(address.value.trim() ? "" : "Enter your delivery address");
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const link = whatsappLink(SHOP.whatsapp, orderText({
    ...Object.fromEntries(new FormData(form)),
    items: bag.map((item) => ({ ...item, name: find(item.id).name, price: money(priceOf(item)) })),
    total: $("total").textContent,
  }));
  $("sent-link").href = link;
  show("sent");
  $("sent").focus();
  window.open(link, "_blank");
});

$("sent-back").addEventListener("click", open);
$("sent-done").addEventListener("click", () => {
  saveBag([]);
  form.reset();
  open();
  $("message").textContent = "Thank you. We will reply to you on WhatsApp.";
});
addEventListener("storage", open); // changed in another tab

open();
