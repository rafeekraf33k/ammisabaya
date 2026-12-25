// Run with: node order.test.js
const assert = require("node:assert");
const { addToBag, readBag, orderText, whatsappLink } = require("./order.js");

// Same abaya and size joins up, a different size does not, and 20 is the most of one item.
const bag = [];
addToBag(bag, { id: "a", size: "56", quantity: 2 });
addToBag(bag, { id: "a", size: "56", quantity: 1 });
addToBag(bag, { id: "a", size: "58", quantity: 1 });
assert.deepEqual(bag, [{ id: "a", size: "56", quantity: 3 }, { id: "a", size: "58", quantity: 1 }]);
addToBag(bag, { id: "a", size: "56", quantity: 20 });
assert.equal(bag[0].quantity, 20);

// A saved bag comes back, without items that are damaged or no longer sold.
const isSold = (item) => item.id === "a";
assert.deepEqual(readBag(JSON.stringify(bag), isSold), bag);
assert.deepEqual(readBag('[{"id":"gone","quantity":1},{"id":"a","quantity":"2"},{"id":"a","quantity":0},{"id":"a","quantity":21}]', isSold), []);
for (const damaged of [null, "", "{", "null", "5", "[null]"]) assert.deepEqual(readBag(damaged, isSold), []);

// The order reaches WhatsApp exactly as written, including Arabic and symbols.
const order = {
  items: [
    { name: "Black & gold abaya", size: "56", quantity: 2, price: "AED 500" },
    { name: "Plain abaya", size: "58", quantity: 1, price: "AED 220" },
  ],
  total: "AED 720", name: "عائشة & Co #1", phone: "+971 50 000 0000", address: "Flat 1\nDubai", note: "",
};
const text = `New abaya order

1. Black & gold abaya
Size 56, quantity 2: AED 500

2. Plain abaya
Size 58, quantity 1: AED 220

Total: AED 720

Name: عائشة & Co #1
Phone: +971 50 000 0000
Address: Flat 1
Dubai`;
assert.equal(orderText(order), text);
assert.equal(orderText({ ...order, note: "Gift" }), `${text}\nNote: Gift`);

const url = new URL(whatsappLink("+971 50 000 0000", text));
assert.equal(url.origin + url.pathname, "https://wa.me/971500000000");
assert.equal(url.searchParams.get("text"), text);
for (const wrong of ["", "0500000000", "12345"]) assert.throws(() => whatsappLink(wrong, text));
console.log("ok");
