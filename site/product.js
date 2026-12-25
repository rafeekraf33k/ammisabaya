import { SHOP } from "./settings.js";
import { MAX_QUANTITY, addToBag, whatsappLink } from "./order.js";
import { $, copy, getProducts, loadBag, money, photo, saveBag, showCards } from "./store.js";

const products = await getProducts();
const product = products.find(({ id }) => id === new URLSearchParams(location.search).get("id"));

if (product) {
  document.title = `${product.name} - Ammi's Abaya`;
  $("name").textContent = product.name;
  $("price").textContent = money(product.price);
  $("description").textContent = product.description;
  $("ask").href = whatsappLink(SHOP.whatsapp, `Hello, I have a question about this abaya: ${product.name}\n${location.href}`);

  product.images.forEach((image, i) => {
    const picture = new Image(1000, 1500);
    picture.alt = i ? `${product.name}, photo ${i + 1}` : product.description;
    picture.src = photo(image);
    $("gallery").append(picture);
  });

  for (const size of SHOP.sizes) {
    const option = copy("size");
    option.querySelector("input").value = size;
    option.querySelector("input").disabled = !product.sizes.includes(size);
    option.querySelector("span").textContent = size;
    $("sizes").append(option);
  }
  $("add").elements.quantity.max = MAX_QUANTITY;
  if (!product.sizes.length) {
    const button = $("add").querySelector("button");
    button.disabled = true;
    button.textContent = "Sold out";
  }

  const others = products.filter((other) => other !== product && other.sizes.length);
  const alike = others.filter((other) => other.collections.some((name) => product.collections.includes(name)));
  showCards("related-list", (alike.length ? alike : others).slice(0, 4));
  $("related").hidden = !others.length;
  $("product").hidden = false;
} else {
  $("missing").hidden = false;
}

$("add").addEventListener("submit", (e) => {
  e.preventDefault();
  const { size, quantity } = e.target.elements;
  const bag = loadBag();
  addToBag(bag, { id: product.id, size: size.value, quantity: quantity.valueAsNumber });
  if (!saveBag(bag)) return;
  $("added").textContent = `Added to your bag: size ${size.value}, quantity ${quantity.value}.`;
  $("added-links").hidden = false;
});
