"use strict";

const $ = selector => document.querySelector(selector);
const shop = $("#shop");
const pos = $("#pos");
const editor = $("#editor");
const notice = $("#notice");
const form = $("#product-form");
const price = new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS", maximumFractionDigits: 0 });
const pictures = {
  sillon: ["assets/sillon.webp", "Sillón rosa"],
  silla: ["assets/silla.webp", "Banquito de madera"],
  lampara: ["assets/lampara.webp", "Lámpara gris de escritorio"],
};
const modules = {
  Ventas: "Acá se registraría lo vendido en el local y el medio de pago.",
  Caja: "Acá se consultarían los cobros, los movimientos y el cierre del día.",
  Facturación: "Una factura es el comprobante fiscal de una venta. Incluye datos del negocio, la fecha, lo vendido y el total. La versión operativa requiere definir cómo factura el local.",
  Reportes: "Acá se podrían ver las ventas y el margen por producto o por período.",
};
let filter = "Todo";
let editingId = null;

function node(tag, content, className) {
  const element = document.createElement(tag);
  if (content !== undefined) element.textContent = content;
  if (className) element.className = className;
  return element;
}

function action(label, className, handler) {
  const button = node("button", label, className);
  button.type = "button";
  button.addEventListener("click", handler);
  return button;
}

function picture(product) {
  const media = node("div", undefined, "product-photo");
  const photo = pictures[product.image];
  if (photo) {
    const image = node("img");
    [image.src, image.alt] = photo;
    image.loading = "lazy";
    media.append(image);
  } else {
    media.append(node("span", "Sin foto"));
  }
  return media;
}

function showNotice(title, description, example = "") {
  $("#notice-title").textContent = title;
  $("#notice-description").textContent = description;
  $("#notice-example").textContent = example;
  $("#notice-example").hidden = !example;
  notice.showModal();
}

function renderShop(products) {
  const categories = ["Todo", ...new Set(products.map(product => product.category))];
  $("#filters").replaceChildren(...categories.map(category => {
    const button = action(category, "filter", () => {
      filter = category;
      renderShop(inventory.read());
      $("#filters").querySelector('[aria-pressed="true"]').focus();
    });
    button.setAttribute("aria-pressed", String(category === filter));
    return button;
  }));
  const visible = filter === "Todo" ? products : products.filter(product => product.category === filter);
  $("#products").replaceChildren(...visible.map(product => {
    const card = node("article", undefined, "product");
    const media = picture(product);
    media.append(node("span", product.stock ? "Disponible" : "Sin stock", product.stock ? "availability" : "availability sold"));
    const body = node("div", undefined, "product-body");
    const details = node("div");
    details.append(node("h3", product.name), node("p", product.variant, "muted"));
    const first = node("div", undefined, "product-heading");
    first.append(details, node("strong", price.format(product.price)));
    const contact = action("Consultar por WhatsApp ↗", "button contact", () => {
      const question = product.stock ? "¿Me pasan más información?" : "¿Me avisan cuando vuelva a ingresar?";
      showNotice("Consulta por WhatsApp", "Vista previa del mensaje. En la tienda real, este botón abriría el WhatsApp del local.", "Hola, Sol y Deco. Vi " + product.name + " (" + product.variant + ") en el catálogo. " + question);
    });
    body.append(first, contact);
    card.append(media, body);
    return card;
  }));
}

function renderPanel(products) {
  const units = products.reduce((total, product) => total + product.stock, 0);
  const counts = [[products.length, "Productos"], [units, "Unidades en stock"], [products.filter(product => product.stock === 0).length, "Agotados"]];
  $("#metrics").replaceChildren(...counts.map(([value, label]) => {
    const metric = node("div", undefined, "metric");
    metric.append(node("span", label), node("strong", value));
    return metric;
  }));
  const head = node("div", undefined, "stock-head");
  head.append(...["Producto", "Precio", "Stock", "Acción"].map(label => node("span", label)));
  $("#stock-list").replaceChildren(head, ...products.map(product => {
    const row = node("div", undefined, "stock-row");
    const identity = node("div", undefined, "stock-name");
    const label = node("div");
    label.append(node("strong", product.name), node("span", product.variant + " · " + product.category, "muted"));
    identity.append(picture(product), label);
    const edit = action("Editar", "button edit", () => openEditor(product));
    edit.setAttribute("aria-label", "Editar " + product.name + " " + product.variant);
    row.append(identity, node("span", price.format(product.price)), node("span", product.stock + " u.", product.stock ? "stock-count" : "stock-count sold"), edit);
    return row;
  }));
}

function openEditor(product) {
  form.reset();
  $("#form-error").textContent = "";
  editingId = product?.id ?? null;
  $("#editor-title").textContent = product ? "Editar producto" : "Nuevo producto";
  if (product) {
    for (const field of ["name", "variant", "price", "stock", "category"]) {
      form.elements.namedItem(field).value = product[field];
    }
  }
  editor.showModal();
  form.elements.namedItem(product ? "stock" : "name").focus();
}

function render() {
  const products = inventory.read();
  renderShop(products);
  renderPanel(products);
}

function route() {
  const panel = location.hash === "#pos";
  pos.hidden = !panel;
  shop.hidden = panel;
  for (const link of document.querySelectorAll(".switch a")) {
    if (link.hash === (panel ? "#pos" : "#tienda")) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
  if (location.hash === "#catalogo") $("#catalogo").scrollIntoView();
  else window.scrollTo(0, 0);
}

form.addEventListener("submit", event => {
  event.preventDefault();
  const values = new FormData(form);
  const name = values.get("name").trim();
  const variant = values.get("variant").trim();
  if (!name || !variant) {
    $("#form-error").textContent = "Completá el nombre y el color o variante.";
    return;
  }
  const category = values.get("category");
  try {
    inventory.save({ id: editingId, name, variant, category, price: Number(values.get("price")), stock: Number(values.get("stock")) });
  } catch {
    $("#form-error").textContent = "No se pudo guardar. Verificá si el navegador permite guardar datos locales.";
    return;
  }
  filter = "Todo";
  editor.close();
  render();
  $("#feedback").textContent = name + " " + variant + " se actualizó en la tienda.";
  const focusTarget = [...document.querySelectorAll(".edit")].find(button => button.getAttribute("aria-label") === "Editar " + name + " " + variant);
  focusTarget?.focus();
});

$("#new-product").addEventListener("click", () => openEditor());
for (const button of document.querySelectorAll("[data-module]")) {
  button.addEventListener("click", () => {
    const name = button.dataset.module;
    const sample = name === "Facturación" ? "Ejemplo didáctico · Sillón Alba rosa × 1 · Total $490.000 · SIN VALIDEZ FISCAL" : "";
    showNotice(name + " · Módulo bloqueado", modules[name], sample);
  });
}
for (const button of document.querySelectorAll("[data-close]")) {
  button.addEventListener("click", () => button.closest("dialog").close());
}
window.addEventListener("hashchange", route);
window.addEventListener("storage", event => {
  if (event.key === inventory.key || event.key === null) render();
});
render();
route();
