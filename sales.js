"use strict";

const saleForm = document.querySelector("#sale-form");
const saleProduct = document.querySelector("#sale-product");
const saleQuantity = document.querySelector("#sale-quantity");
const saleButton = document.querySelector("#register-sale");
const saleFeedback = document.querySelector("#sale-feedback");
const invoiceDialog = document.querySelector("#invoice");
const date = new Intl.DateTimeFormat("es-AR", { dateStyle: "short", timeStyle: "short" });
let salePending = false;

function updateSaleTotal() {
  const product = inventory.read().find(item => item.id === saleProduct.value);
  const quantity = saleQuantity.valueAsNumber;
  saleQuantity.max = product?.stock ?? 1;
  saleQuantity.disabled = !product;
  saleButton.disabled = !product || salePending;
  $("#sale-total").textContent = product && Number.isInteger(quantity) && quantity > 0
    ? "Total " + price.format(quantity * product.price)
    : "Elegí un producto con stock.";
}

function showInvoice(sale) {
  const fields = [
    ["Emisor", "Sol y Deco"],
    ["Venta", "#" + sale.id],
    ["Fecha de emisión", date.format(new Date(sale.invoiceDate))],
    ["Producto", sale.quantity + " × " + sale.item],
    ["Precio unitario", price.format(sale.unitPrice)],
    ["Total", price.format(sale.total)],
  ];
  $("#invoice-details").replaceChildren(...fields.map(([label, value]) => {
    const row = node("div");
    row.append(node("dt", label), node("dd", value));
    return row;
  }));
  invoiceDialog.showModal();
}

function renderSales(products, sales) {
  const selected = saleProduct.value;
  const available = products.filter(product => product.stock > 0);
  saleProduct.replaceChildren(...available.map(product => new Option(
    product.name + " " + product.variant + " · " + product.stock + " u.", product.id
  )));
  if (available.some(product => product.id === selected)) saleProduct.value = selected;
  else saleQuantity.value = "1";
  saleProduct.disabled = available.length === 0;
  updateSaleTotal();

  const rows = sales.slice().reverse().map(sale => {
    const row = node("div", undefined, "sale-row");
    const detail = node("div");
    detail.append(
      node("strong", "#" + sale.id + " · " + sale.item),
      node("p", sale.quantity + " u. · " + date.format(new Date(sale.date)), "muted")
    );
    const invoiceButton = action(sale.invoiceDate ? "Ver factura" : "Emitir factura", "button edit", async () => {
      if (sale.invoiceDate) {
        showInvoice(sale);
        return;
      }
      invoiceButton.disabled = true;
      try {
        const issued = await inventory.invoice(sale.id);
        render();
        $("#sales-history").querySelector('[data-sale="' + sale.id + '"]').focus();
        showInvoice(issued);
      } catch {
        saleFeedback.textContent = "No se pudo guardar la factura de muestra.";
      } finally {
        invoiceButton.disabled = false;
      }
    });
    invoiceButton.dataset.sale = sale.id;
    row.append(detail, node("strong", price.format(sale.total)), invoiceButton);
    return row;
  });
  $("#sales-history").replaceChildren(...(rows.length ? rows : [node("p", "Todavía no hay ventas.", "sales-empty muted")]));
}

saleProduct.addEventListener("change", () => {
  saleQuantity.value = "1";
  updateSaleTotal();
});
saleQuantity.addEventListener("input", updateSaleTotal);
saleForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (salePending || !saleProduct.value) return;
  salePending = true;
  saleButton.disabled = true;
  saleFeedback.textContent = "";
  try {
    const sale = await inventory.sell(saleProduct.value, saleQuantity.valueAsNumber);
    saleQuantity.value = "1";
    saleFeedback.textContent = "Venta #" + sale.id + " registrada. El stock ya está actualizado.";
    render();
    $("#sales-history").querySelector('[data-sale="' + sale.id + '"]').focus();
  } catch (error) {
    saleFeedback.textContent = error instanceof RangeError ? error.message : "No se pudo guardar la venta.";
  } finally {
    salePending = false;
    updateSaleTotal();
  }
});
