"use strict";

const inventory = (() => {
  const key = "soli-deco-inventario-v1";
  const initial = [
    { id: "alba-rosa", name: "Sillón Alba", variant: "Rosa", category: "Muebles", price: 490000, stock: 20, image: "sillon" },
    { id: "lia-natural", name: "Banquito Lía", variant: "Natural", category: "Muebles", price: 125000, stock: 8, image: "silla" },
    { id: "lino-crudo", name: "Lámpara Nube", variant: "Gris", category: "Iluminación", price: 79000, stock: 5, image: "lampara" },
  ];

  function read() {
    const saved = localStorage.getItem(key);
    return saved === null ? initial : JSON.parse(saved);
  }

  function save(product) {
    const products = read();
    const next = product.id
      ? products.map(item => item.id === product.id ? { ...item, ...product } : item)
      : [...products, { ...product, id: crypto.randomUUID() }];
    localStorage.setItem(key, JSON.stringify(next));
  }

  return { key, read, save };
})();
