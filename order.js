// Builds the WhatsApp link that carries the order and the customer's details.
function orderLink(number, order) {
  if (!/^\d{8,15}$/.test(number)) throw new Error("Set your WhatsApp number in products.js");
  const lines = [
    "New abaya order",
    "",
    `Abaya: ${order.product}`,
    `Size: ${order.size}`,
    `Quantity: ${order.quantity}`,
    `Total: ${order.total}`,
    "",
    `Name: ${order.name}`,
    `Phone: ${order.phone}`,
    `Address: ${order.address}`,
  ];
  if (order.note) lines.push(`Note: ${order.note}`);
  return `https://wa.me/${number}?text=${encodeURIComponent(lines.join("\n"))}`;
}

if (typeof module !== "undefined") module.exports = orderLink;
