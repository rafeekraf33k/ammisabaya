const $ = (id) => document.getElementById(id);
const money = (amount) => `${SHOP.currency} ${amount.toLocaleString("en")}`;
const photo = (product) => `images/${encodeURIComponent(product.image)}`;
const idOf = (product) => product.image.split(".")[0];
const linkTo = (product) => `#${encodeURIComponent(idOf(product))}`;
const findProduct = (id) => PRODUCTS.find((product) => idOf(product) === id);
const copy = (template) => $(template).content.firstElementChild.cloneNode(true);

// The page

for (const product of PRODUCTS) {
  const card = copy("card");
  card.querySelector("a").href = linkTo(product);
  card.querySelector("img").src = photo(product);
  card.querySelector("img").alt = product.description;
  card.querySelector(".name").textContent = product.name;
  card.querySelector(".price").textContent = money(product.price);
  $("grid").append(card);
}

for (const size of SHOP.sizes) {
  const option = copy("size-option");
  option.querySelector("input").value = size;
  option.querySelector("span").textContent = size;
  $("size-options").append(option);

  const row = $("size-rows").insertRow();
  row.insertCell().textContent = size;
  row.insertCell().textContent = Math.round(size * 2.54);
}

for (const button of document.querySelectorAll(".close")) {
  button.addEventListener("click", () => button.closest("dialog").close());
}

// One abaya. The address names it (#navy-silver), so its link can be shared and Back closes it.

const productInAddress = () => PRODUCTS.find((product) => linkTo(product) === location.hash);
let openedHere = false; // false when the visitor arrived on a shared link

function showProduct() {
  const product = productInAddress();
  if (!product) return $("product").close();
  $("product-image").src = photo(product);
  $("product-name").textContent = product.name;
  $("product-price").textContent = money(product.price);
  $("product-description").textContent = product.description;
  $("add").elements.quantity.value = 1;
  if (!$("product").open) $("product").showModal();
  $("product").scrollTop = 0;
}

addEventListener("hashchange", () => {
  openedHere = true;
  showProduct();
});

$("product").addEventListener("close", () => {
  if (!productInAddress()) return;
  if (openedHere) history.back();
  else history.replaceState(null, "", location.pathname);
});

$("add").elements.quantity.max = MAX_QUANTITY;
$("add").addEventListener("submit", (e) => {
  e.preventDefault();
  const { size, quantity } = e.target.elements;
  addToBag(bag, { id: idOf(productInAddress()), size: size.value, quantity: quantity.valueAsNumber });
  saveBag();
  $("product").close();
  showBag();
});

// The bag

let bag = [];
const priceOf = (item) => findProduct(item.id).price * item.quantity;

function loadBag() {
  let saved = null;
  try { saved = localStorage.getItem("bag"); } catch {} // blocked by the browser: start empty
  bag = readBag(saved, (item) => findProduct(item.id) && SHOP.sizes.includes(item.size));
  renderBag();
}

function saveBag() {
  try { localStorage.setItem("bag", JSON.stringify(bag)); } catch {} // blocked: it lasts until the page closes
}

function renderBag() {
  $("bag-items").replaceChildren(...bag.map((item) => {
    const product = findProduct(item.id);
    const row = copy("bag-row");
    row.querySelector("img").src = photo(product);
    row.querySelector(".name").textContent = product.name;
    row.querySelector(".size").textContent = `Size ${item.size}`;

    const quantity = row.querySelector("input");
    quantity.max = MAX_QUANTITY;
    quantity.value = item.quantity;
    quantity.addEventListener("input", () => {
      if (!quantity.validity.valid) return;
      item.quantity = quantity.valueAsNumber;
      saveBag();
      updateTotals();
    });

    const remove = row.querySelector("button");
    remove.setAttribute("aria-label", `Remove ${product.name}, size ${item.size}`);
    remove.addEventListener("click", () => {
      bag.splice(bag.indexOf(item), 1);
      saveBag();
      showBag();
      $("bag-title").focus();
    });
    return row;
  }));
  updateTotals();
}

function updateTotals() {
  [...$("bag-items").children].forEach((row, i) => {
    row.querySelector(".price").textContent = money(priceOf(bag[i]));
  });
  $("total").textContent = money(bag.reduce((sum, item) => sum + priceOf(item), 0));
  $("bag-count").textContent = bag.reduce((sum, item) => sum + item.quantity, 0);
}

// Shows one part of the bag: "bag-empty", "checkout" or "sent".
function showPart(part) {
  for (const id of ["bag-empty", "checkout", "sent"]) $(id).hidden = id !== part;
}

function showBag() {
  renderBag();
  $("bag-message").textContent = "Your bag is empty.";
  $("checkout-error").textContent = "";
  showPart(bag.length ? "checkout" : "bag-empty");
  if (!$("bag").open) $("bag").showModal();
  $("bag").scrollTop = 0;
}

$("open-bag").addEventListener("click", showBag);
$("bag").addEventListener("click", (e) => {
  if (e.target.closest('a[href^="#"]')) $("bag").close();
});
addEventListener("storage", () => { // changed in another tab
  loadBag();
  if ($("bag").open) showBag();
});

// The order

const address = $("checkout").elements.address;
address.addEventListener("input", () => {
  address.setCustomValidity(address.value.trim() ? "" : "Enter your delivery address");
});

$("checkout").addEventListener("submit", (e) => {
  e.preventDefault();
  try {
    const link = whatsappLink(SHOP.whatsapp, orderText({
      ...Object.fromEntries(new FormData(e.target)),
      items: bag.map((item) => ({ ...item, name: findProduct(item.id).name, price: money(priceOf(item)) })),
      total: $("total").textContent,
    }));
    $("sent-link").href = link;
    showPart("sent");
    $("sent").focus();
    window.open(link, "_blank");
  } catch (error) {
    console.error(error);
    $("checkout-error").textContent = "We can't take orders right now. Please try again later.";
  }
});

$("sent-back").addEventListener("click", showBag);
$("sent-done").addEventListener("click", () => {
  bag = [];
  saveBag();
  $("checkout").reset();
  showBag();
  $("bag-message").textContent = "Thank you. We will reply to you on WhatsApp.";
});

loadBag();
showProduct();
// Last, so a mistyped number cannot stop the rest of the shop.
document.querySelector(".chat").href = whatsappLink(SHOP.whatsapp, "Hello, I have a question about your abayas.");
