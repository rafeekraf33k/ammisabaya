import { SHOP } from "./settings.js";
import { whatsappLink } from "./order.js";
import { $ } from "./store.js";

$("contact").addEventListener("submit", (e) => {
  e.preventDefault();
  const { name, message } = Object.fromEntries(new FormData(e.target));
  window.open(whatsappLink(SHOP.whatsapp, `${message}\n\n${name}`), "_blank");
  $("contact-status").textContent = "WhatsApp is open with your message. Press send there to finish.";
});
