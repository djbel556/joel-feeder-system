import { createId } from "./storage.js";

export function isLowStock(product) {
  return product.stock <= product.lowStockLevel;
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
