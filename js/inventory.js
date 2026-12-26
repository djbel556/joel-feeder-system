import { createId } from "./storage.js";

export function isLowStock(product) {
  return product.stock <= product.lowStockLevel;
}

export function addProduct(state, details) {
  const name = typeof details.name === "string" ? details.name.trim() : "";
  const brand = typeof details.brand === "string" ? details.brand.trim() : "";
  const size = typeof details.size === "string" ? details.size.trim() : "";
  if (!name || !brand || !size) throw new Error("Isulat ang ngalan, brand, ug gidak-on sa produkto.");
  if (!Number.isFinite(details.price) || details.price < 0.01) throw new Error("Ang presyo kinahanglan labing menos ₱0.01.");
  if (!Number.isInteger(details.stock) || details.stock < 0) throw new Error("Ang stock kinahanglan sero o tibuok nga numero.");
  if (!Number.isInteger(details.lowStockLevel) || details.lowStockLevel < 0) throw new Error("Ang pahimangno sa stock kinahanglan sero o tibuok nga numero.");

  const product = {
    id: createId("product"),
    name,
    brand,
    size,
    price: Math.round((details.price + Number.EPSILON) * 100) / 100,
    stock: details.stock,
    lowStockLevel: details.lowStockLevel
  };
  state.products.push(product);
  if (product.stock > 0) {
    state.movements.push({
      id: createId("move"),
      date: new Date().toISOString(),
      productId: product.id,
      type: "in",
      qty: product.stock,
      note: "Pasiunang stock"
    });
  }
}

function getActiveProduct(state, productId) {
  const product = state.products.find((item) => item.id === productId);
  if (!product) throw new Error("Pilia ang produkto.");
  if (product.archived) throw new Error("Ibalik una ang produkto aron mausab ang stock o presyo.");
  return product;
}

export function addStock(state, productId, qty) {
  const product = getActiveProduct(state, productId);
  if (!Number.isInteger(qty) || qty <= 0) throw new Error("Ang gidaghanon kinahanglan tibuok nga numero nga labaw sa sero.");
  product.stock += qty;
  state.movements.push({ id: createId("move"), date: new Date().toISOString(), productId, type: "in", qty, note: "Nadugang nga stock" });
}

export function adjustStock(state, productId, newStock, note) {
  const product = getActiveProduct(state, productId);
  if (!Number.isInteger(newStock) || newStock < 0) throw new Error("Ang ihap kinahanglan sero o tibuok nga numero.");
  if (!note.trim()) throw new Error("Isulat nganong gitul-id ang ihap.");
  const difference = newStock - product.stock;
  if (difference === 0) throw new Error("Pareho ra ang bag-ong ihap sa stock karon.");
  product.stock = newStock;
  state.movements.push({ id: createId("move"), date: new Date().toISOString(), productId, type: "adjust", qty: difference, note: note.trim() });
}

export function updatePrice(state, productId, newPrice) {
  const product = getActiveProduct(state, productId);
  if (!Number.isFinite(newPrice) || newPrice < 0.01) throw new Error("Ang presyo kinahanglan labing menos ₱0.01.");
  product.price = Math.round((newPrice + Number.EPSILON) * 100) / 100;
}
