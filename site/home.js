import { SHOP } from "./settings.js";
import { $, copy, getProducts, photo, showCards } from "./store.js";

const products = await getProducts();
showCards("new", products.slice(0, 6));

const shown = new Set(products.slice(0, 6));
for (const name of SHOP.collections) {
  const inside = products.filter((product) => product.collections.includes(name));
  // Prefer an abaya that is not already on this page.
  const cover = inside.find((product) => !shown.has(product)) ?? inside[0];
  if (!cover) continue;
  shown.add(cover);
  const tile = copy("card");
  tile.querySelector("a").href = `shop.html?collection=${encodeURIComponent(name)}`;
  tile.querySelector("img").alt = "";
  tile.querySelector("img").src = photo(cover.images[0]);
  tile.querySelector(".name").textContent = name;
  tile.querySelector(".price").remove();
  $("collections").append(tile);
}
