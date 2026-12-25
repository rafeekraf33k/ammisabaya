const $ = (id) => document.getElementById(id);
const money = (amount) => `${SHOP.currency} ${amount.toLocaleString("en")}`;
const form = $("form");
let current;

$("grid").innerHTML = PRODUCTS.map((p, i) => `
  <li>
    <button type="button" class="product" data-index="${i}">
      <img src="images/${p.image}" alt="${p.alt}" loading="lazy" width="1000" height="1500">
      <span class="name">${p.name}</span>
      <span class="price">${money(p.price)}</span>
    </button>
  </li>`).join("");

$("sizes").innerHTML = SHOP.sizes.map((s) =>
  `<label><input type="radio" name="size" value="${s}" required><span>${s}</span></label>`).join("");

const updateTotal = () => { $("total").textContent = money(current.price * form.quantity.value); };

$("grid").addEventListener("click", (e) => {
  const button = e.target.closest(".product");
  if (!button) return;
  current = PRODUCTS[button.dataset.index];
  $("dialog-name").textContent = current.name;
  $("dialog-price").textContent = money(current.price);
  $("dialog-image").src = `images/${current.image}`;
  $("dialog-image").alt = current.alt;
  $("status").textContent = "";
  updateTotal();
  $("dialog").showModal();
  $("dialog").scrollTop = 0;
});

$("close").addEventListener("click", () => $("dialog").close());
form.quantity.addEventListener("input", updateTotal);

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const order = Object.fromEntries(new FormData(form));
  order.product = current.name;
  order.total = $("total").textContent;
  try {
    const link = orderLink(SHOP.whatsapp, order);
    $("status").innerHTML = `Press send in WhatsApp to finish your order. If it did not open, <a href="${link}" target="_blank">open WhatsApp</a>.`;
    window.open(link, "_blank");
  } catch (error) {
    console.error(error);
    $("status").textContent = "Ordering is not open yet. Please check back soon.";
  }
  $("status").scrollIntoView();
});
