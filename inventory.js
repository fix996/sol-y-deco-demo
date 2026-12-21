"use strict";

const inventory = (() => {
  const key = "soli-deco-inventario-v1";
  const initial = [
    { id: "alba-rosa", name: "Sillón Alba", variant: "Rosa", category: "Muebles", price: 490000, stock: 20, image: "sillon" },
    { id: "lia-natural", name: "Banquito Lía", variant: "Natural", category: "Muebles", price: 125000, stock: 8, image: "silla" },
    { id: "lino-crudo", name: "Lámpara Nube", variant: "Gris", category: "Iluminación", price: 79000, stock: 5, image: "lampara" },
  ];

  function snapshot() {
    const saved = localStorage.getItem(key);
    const state = saved === null ? initial : JSON.parse(saved);
    return Array.isArray(state) ? { products: state, sales: [] } : state;
  }

  function read() {
    return snapshot().products;
  }

  async function update(change) {
    const write = () => {
      const state = snapshot();
      const result = change(state);
      localStorage.setItem(key, JSON.stringify(state));
      return result;
    };
    return navigator.locks ? navigator.locks.request(key, write) : write();
  }

  function save(product) {
    return update(state => {
      state.products = product.id
        ? state.products.map(item => item.id === product.id ? { ...item, ...product } : item)
        : [...state.products, { ...product, id: crypto.randomUUID() }];
    });
  }

  function sell(productId, quantity) {
    return update(state => {
      const product = state.products.find(item => item.id === productId);
      if (!product || !Number.isInteger(quantity) || quantity < 1 || product.stock < quantity) {
        throw new RangeError("No hay stock suficiente para esa cantidad.");
      }
      const sale = {
        id: state.sales.length + 1,
        date: new Date().toISOString(),
        item: product.name + " " + product.variant,
        quantity,
        unitPrice: product.price,
        total: product.price * quantity,
      };
      state.products = state.products.map(item => item.id === productId ? { ...item, stock: item.stock - quantity } : item);
      state.sales.push(sale);
      return sale;
    });
  }

  function invoice(saleId) {
    return update(state => {
      const sale = state.sales.find(item => item.id === saleId);
      sale.invoiceDate ??= new Date().toISOString();
      return sale;
    });
  }

  return { key, snapshot, read, save, sell, invoice };
})();
