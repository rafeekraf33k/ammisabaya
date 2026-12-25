// Builds the website into public/. Run with: node build.js
// It stops with an error, and the live site stays as it was, if a link or photo is missing.
import { cpSync, existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { SHOP } from "./site/settings.js";
import { whatsappLink } from "./site/order.js";

rmSync("public", { recursive: true, force: true });
cpSync("site", "public", { recursive: true });

const collections = SHOP.collections
  .map((name) => `<a href="shop.html?collection=${encodeURIComponent(name)}">${name}</a>`).join("\n");
const layout = readFileSync("layout.html", "utf8");
const pages = {};

for (const file of readdirSync("pages")) {
  const content = readFileSync(`pages/${file}`, "utf8");
  const [, title, description] = content.match(/^<!-- (.+?) \| (.+?) -->/);
  const values = {
    title: file === "index.html" ? title : `${title} - Ammi's Abaya`,
    description,
    // The 404 page appears at any address, so its links have to start from the home page.
    head: { "404.html": '<base href="/">', "upload.html": '<meta name="robots" content="noindex">' }[file] ?? "",
    collections,
    chat: whatsappLink(SHOP.whatsapp, "Hello, I have a question about your abayas."),
  };
  pages[file] = layout
    .replaceAll(`href="${file}"`, `href="${file}" aria-current="page"`)
    .replace("{{content}}", () => content)
    .replaceAll(/{{(\w+)}}/g, (_, name) => values[name]);
  writeFileSync(`public/${file}`, pages[file]);
}

const problems = [];
for (const [file, html] of Object.entries(pages)) {
  for (const [, link] of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    if (/^(https:|data:|\/$)/.test(link)) continue;
    const [path, id] = link.replace(/\?[^#]*/, "").split("#");
    if (path && !existsSync(`public/${path}`)) problems.push(`${file} links to ${link}, which does not exist`);
    if (id && !(pages[path || file] ?? "").includes(`id="${id}"`)) problems.push(`${file} links to ${link}, but nothing there has that id`);
  }
}
for (const product of JSON.parse(readFileSync("site/products.json", "utf8"))) {
  if (!product.images.length) problems.push(`${product.name} has no photo`);
  for (const image of product.images) {
    if (!existsSync(`public/images/${image}`)) problems.push(`${product.name} needs the photo ${image}, which does not exist`);
  }
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Built ${Object.keys(pages).length} pages`);
