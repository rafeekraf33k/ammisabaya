# Ammi's Abaya

An abaya shop that takes orders on WhatsApp. Customers add abayas to a bag and fill in their name, phone number and address, and WhatsApp opens with the whole order written out to your number. You receive it when they press send.

The store is live at https://ammisabaya.onrender.com. Render builds it from the `claude/youthful-dirac-8q0fpb` branch using the settings in `render.yaml`.

Open `index.html` in a browser to see it on your computer. There is nothing to install or build.

Your WhatsApp number, currency, sizes, prices and abayas are all in `products.js`. The prices and Pexels stock photos there are examples: replace them with your own. Photos go in the `images` folder.

Check the bag and the order message with `node order.test.js`.
