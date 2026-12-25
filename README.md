# Ammi's Abaya

An online abaya shop that takes orders on WhatsApp. Customers fill a bag and enter their name, phone number and address, and WhatsApp opens with the whole order written out to your number. You receive it when they press send.

The shop is live at https://ammisabaya.onrender.com. Render builds it from the `claude/youthful-dirac-8q0fpb` branch using the settings in `render.yaml`.

## Adding abayas

Open https://ammisabaya.onrender.com/upload.html and follow the steps to connect your phone or computer once. After that you can add, change and remove abayas there. Changes show in the shop within about 5 minutes.

The prices, sizes and photos that came with the shop are examples. The photos are free stock photos from Pexels, so replace them with your own abayas.

## Changing the website

- `site/settings.js`: your WhatsApp number, currency, sizes and styles
- `pages/`: the text of each page
- `layout.html`: the header and footer
- `site/`: the design, scripts, photos and the list of abayas

Build the website into `public/` with `node build.js`. It stops if a link or photo is missing. Check the bag and the order message with `node test.js`.
