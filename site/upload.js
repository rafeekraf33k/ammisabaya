// The upload page. It saves abayas and photos straight to the shop's GitHub repository.
import { SHOP } from "./settings.js";
import { $, copy, money, photo } from "./store.js";

const API = `https://api.github.com/repos/${SHOP.repository}/`;
const form = $("abaya");
let key = localStorage.getItem("key");
let editing = null; // the id of the abaya being changed

async function github(path, { method = "GET", body, raw } = {}) {
  let response;
  try {
    response = await fetch(API + path, {
      method,
      body: body && JSON.stringify(body),
      cache: "no-store",
      headers: { Authorization: `Bearer ${key}`, Accept: `application/vnd.github.${raw ? "raw+" : ""}json` },
    });
  } catch {
    throw new Error("No connection. Check your internet and try again.");
  }
  if (response.ok) return response.json();
  const problems = {
    401: "Your key is wrong or has expired. Make a new one and connect again.",
    403: "This key is not allowed to save to your shop. Make a new one and choose the right repository.",
    404: "This key is not allowed to save to your shop. Make a new one and choose the right repository.",
  };
  throw Object.assign(new Error(problems[response.status] ?? `GitHub could not save this (${response.status}). Try again in a minute.`), { status: response.status });
}

const readProducts = (version) => github(`contents/site/products.json?ref=${version}`, { raw: true });

// Saves the photos and the changed list together, so the shop never shows one without the other.
async function publish(message, change, photos = []) {
  const files = [];
  for (const { name, content } of photos) {
    const { sha } = await github("git/blobs", { method: "POST", body: { content, encoding: "base64" } });
    files.push({ path: `site/images/${name}`, mode: "100644", type: "blob", sha });
  }
  for (let attempt = 1; ; attempt++) {
    const parent = (await github(`git/ref/heads/${SHOP.branch}`)).object.sha;
    const products = change(await readProducts(parent));
    const tree = await github("git/trees", { method: "POST", body: {
      base_tree: (await github(`git/commits/${parent}`)).tree.sha,
      tree: [...files, { path: "site/products.json", mode: "100644", type: "blob", content: `${JSON.stringify(products, null, 2)}\n` }],
    } });
    const commit = await github("git/commits", { method: "POST", body: { message, tree: tree.sha, parents: [parent] } });
    try {
      await github(`git/refs/heads/${SHOP.branch}`, { method: "PATCH", body: { sha: commit.sha } });
      return products;
    } catch (error) {
      // Something else was saved in the meantime. Start again from the newest list.
      if (![409, 422].includes(error.status) || attempt === 3) throw error;
    }
  }
}

// A new photo is on GitHub at once, and on the website when Render has published it again.
function showPhoto(img, name) {
  img.onerror = () => {
    img.onerror = null;
    img.src = `https://raw.githubusercontent.com/${SHOP.repository}/refs/heads/${SHOP.branch}/site/${photo(name)}`;
  };
  img.src = photo(name);
}

// Makes a photo small enough for the web. Drawing it again also removes the place it was taken.
async function shrink(file) {
  let picture;
  try {
    picture = await createImageBitmap(file);
  } catch {
    throw new Error(`“${file.name}” can't be opened. Save it as a JPG and choose it again.`);
  }
  const scale = Math.min(1, 1200 / picture.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  const drawing = canvas.getContext("2d");
  drawing.fillStyle = "#fff"; // behind see-through pictures
  drawing.fillRect(0, 0, canvas.width, canvas.height);
  drawing.drawImage(picture, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82).split(",")[1];
}

function newId(name, products) {
  const base = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "abaya";
  let id = base;
  for (let n = 2; products.some((product) => product.id === id); n++) id = `${base}-${n}`;
  return id;
}

function say(message, isProblem = false) {
  $("message").textContent = message;
  $("message").classList.toggle("problem", isProblem);
  if (message) $("message").scrollIntoView({ block: "center" });
}

// Runs one job at a time, with the form locked until it ends.
async function work(message, job) {
  $("fields").disabled = true;
  $("list").inert = true;
  say(message);
  try {
    say(await job());
  } catch (error) {
    console.error(error);
    say(error.message, true);
  }
  $("fields").disabled = false;
  $("list").inert = false;
}

function choices(container, name, values) {
  for (const value of values) {
    const option = copy("option");
    Object.assign(option.querySelector("input"), { name, value });
    option.querySelector("span").textContent = value;
    $(container).append(option);
  }
}

const boxes = (name) => [...form.querySelectorAll(`input[name="${name}"]`)];
const ticked = (name) => boxes(name).filter((box) => box.checked).map((box) => box.value);

function fillForm(product) {
  form.reset();
  $("previews").replaceChildren();
  editing = product?.id ?? null;
  form.elements.photos.required = !product;
  form.elements.name.value = product?.name ?? "";
  form.elements.price.value = product?.price ?? "";
  form.elements.description.value = product?.description ?? "";
  for (const box of boxes("collections")) box.checked = product?.collections.includes(box.value) ?? false;
  for (const box of boxes("sizes")) box.checked = product?.sizes.includes(box.value) ?? true;
  for (const image of product?.images ?? []) {
    const preview = new Image();
    preview.alt = "";
    showPhoto(preview, image);
    $("previews").append(preview);
  }
  $("photos-hint").textContent = product ? "(choose new ones only to replace these)" : "(the first one is the main photo)";
  $("form-title").textContent = product ? `Change “${product.name}”` : "Add an abaya";
  $("save").textContent = product ? "Save changes" : "Publish abaya";
  $("cancel").hidden = !product;
}

function showList(products) {
  $("list").replaceChildren(...products.map((product) => {
    const row = copy("row");
    showPhoto(row.querySelector("img"), product.images[0]);
    row.querySelector(".name").textContent = product.name;
    row.querySelector(".price").textContent = money(product.price) + (product.sizes.length ? "" : ", sold out");
    const [edit, remove] = row.querySelectorAll("button");
    edit.setAttribute("aria-label", `Edit ${product.name}`);
    edit.addEventListener("click", () => {
      fillForm(product);
      $("form-title").scrollIntoView();
      form.elements.name.focus({ preventScroll: true });
    });
    remove.setAttribute("aria-label", `Remove ${product.name}`);
    remove.addEventListener("click", () => {
      if (!confirm(`Remove “${product.name}” from the shop?`)) return;
      work("Removing…", async () => {
        // shortcut: its photos stay in site/images, delete them by hand if the folder grows too large
        showList(await publish(`Remove ${product.name}`, (all) => all.filter(({ id }) => id !== product.id)));
        if (editing === product.id) fillForm();
        return `“${product.name}” is removed. It leaves the shop in about a minute.`;
      });
    });
    return row;
  }));
}

async function open() {
  $("connect").hidden = Boolean(key);
  $("manage").hidden = !key;
  if (!key) return;
  await work("Loading your abayas…", async () => {
    showList(await readProducts(SHOP.branch));
    return "";
  });
}

form.elements.photos.addEventListener("change", (e) => {
  $("previews").replaceChildren(...[...e.target.files].map((file) => {
    const preview = new Image();
    preview.alt = "";
    preview.src = URL.createObjectURL(file);
    preview.onload = () => URL.revokeObjectURL(preview.src);
    return preview;
  }));
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const details = {
    name: form.elements.name.value.trim(),
    price: form.elements.price.valueAsNumber,
    description: form.elements.description.value.trim(),
    collections: ticked("collections"),
    sizes: ticked("sizes"),
  };
  const files = [...form.elements.photos.files];
  const id = editing;
  work("Publishing… keep this page open.", async () => {
    const stamp = Date.now();
    const photos = [];
    for (const [i, file] of files.entries()) {
      photos.push({ name: `${newId(details.name, [])}-${stamp}-${i + 1}.jpg`, content: await shrink(file) });
    }
    if (photos.length) details.images = photos.map(({ name }) => name);
    showList(await publish(`${id ? "Change" : "Add"} ${details.name}`, (all) => {
      if (!id) return [{ id: newId(details.name, all), ...details }, ...all];
      if (!all.some((product) => product.id === id)) throw new Error("This abaya was removed from the shop in the meantime.");
      return all.map((product) => (product.id === id ? { ...product, ...details } : product));
    }, photos));
    fillForm();
    return `“${details.name}” is saved. It shows in the shop in about a minute.`;
  });
});

$("cancel").addEventListener("click", () => fillForm());

$("connect").addEventListener("submit", async (e) => {
  e.preventDefault();
  const button = e.target.querySelector("button");
  key = e.target.elements.key.value.trim();
  button.disabled = true;
  try {
    // Saving a loose piece of text proves that the key may save, and changes nothing in the shop.
    await github("git/blobs", { method: "POST", body: { content: "test", encoding: "utf-8" } });
    localStorage.setItem("key", key);
    e.target.reset();
    await open();
    if (!$("message").classList.contains("problem")) say("This device is connected.");
  } catch (error) {
    key = null;
    say(error.message, true);
  }
  button.disabled = false;
});

$("forget").addEventListener("click", () => {
  localStorage.removeItem("key");
  key = null;
  open();
  say("This device is disconnected.");
});

const [owner, repository] = SHOP.repository.split("/");
$("repository").textContent = repository;
$("make-key").href += `?${new URLSearchParams({
  name: "Ammi's Abaya upload page",
  description: "Lets the upload page save abayas to the shop",
  target_name: owner,
  expires_in: 366,
  contents: "write",
})}`;
$("price-label").textContent = `Price in ${SHOP.currency}`;
choices("collections", "collections", SHOP.collections);
choices("sizes", "sizes", SHOP.sizes);
fillForm();
open();
