const MAX_QUANTITY = 20;

// Adds an item to the bag, joining it with the same abaya in the same size.
function addToBag(bag, item) {
  const same = bag.find((other) => other.id === item.id && other.size === item.size);
  if (same) same.quantity = Math.min(MAX_QUANTITY, same.quantity + item.quantity);
  else bag.push(item);
}

// Reads a saved bag, dropping anything damaged or no longer sold.
function readBag(saved, isSold) {
  try {
    return JSON.parse(saved ?? "[]").filter((item) =>
      isSold(item) && Number.isInteger(item.quantity) && item.quantity >= 1 && item.quantity <= MAX_QUANTITY);
  } catch {
    return [];
  }
}

// The message the shop receives.
// shortcut: WhatsApp is the only record of an order, add a database when you need order history.
function orderText(order) {
  const lines = ["New abaya order", ""];
  order.items.forEach((item, i) =>
    lines.push(`${i + 1}. ${item.name}`, `Size ${item.size}, quantity ${item.quantity}: ${item.price}`, ""));
  lines.push(
    `Total: ${order.total}`,
    "",
    `Name: ${order.name}`,
    `Phone: ${order.phone}`,
    `Address: ${order.address}`,
  );
  if (order.note) lines.push(`Note: ${order.note}`);
  return lines.join("\n");
}

// Opens a WhatsApp chat with the shop, with the message already typed.
function whatsappLink(number, text) {
  const digits = number.replace(/\D/g, "");
  // A number starting with 0 has no country code, so orders would go to a stranger.
  if (!/^[1-9]\d{7,14}$/.test(digits)) throw new Error("Set your WhatsApp number in products.js, starting with the country code");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

if (typeof module !== "undefined") module.exports = { addToBag, readBag, orderText, whatsappLink };
