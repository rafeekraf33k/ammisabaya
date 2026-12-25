// Run with: node order.test.js
const assert = require("node:assert");
const orderLink = require("./order.js");

const order = {
  product: "Black abaya", size: "56", quantity: "2", total: "AED 500",
  name: "Aisha & Co #1", phone: "+971 50 000 0000", address: "Flat 1\nDubai", note: "",
};
const url = new URL(orderLink("971500000000", order));
const text = url.searchParams.get("text");

assert.equal(url.origin + url.pathname, "https://wa.me/971500000000");
for (const part of ["Black abaya", "Size: 56", "Quantity: 2", "AED 500", "Aisha & Co #1", "+971 50 000 0000", "Flat 1\nDubai"])
  assert.ok(text.includes(part), part);
assert.ok(!text.includes("Note:"));
assert.throws(() => orderLink("", order));
console.log("ok");
