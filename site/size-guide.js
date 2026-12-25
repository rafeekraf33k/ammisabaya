import { SHOP } from "./settings.js";
import { $ } from "./store.js";

for (const size of SHOP.sizes) {
  const row = $("rows").insertRow();
  row.insertCell().textContent = size;
  row.insertCell().textContent = Math.round(size * 2.54);
}
