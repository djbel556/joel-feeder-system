import { createId } from "./storage.js";

export function recordSale(state, { storeId, items, paymentType }) {
  const store = state.stores.find((entry) => entry.id === storeId && !entry.archived);
  if (!store) throw new Error("Pilia ang aktibong tindahan.");
  if (!["cash", "utang"].includes(paymentType)) throw new Error("Pilia ang Cash o Utang.");
  if (!Array.isArray(items) || items.length === 0) throw new Error("Pagpili og produkto una.");

  const normalized = [];
  for (const item of items) {
    const product = state.products.find((entry) => entry.id === item.productId);
    if (!product) throw new Error("Dili na magamit ang gipiling produkto.");
    if (product.archived) throw new Error("Ibalik una ang gi-archive nga produkto aron ibaligya.");
    if (!Number.isInteger(item.qty) || item.qty <= 0) throw new Error("Ang gidaghanon kinahanglan tibuok nga numero nga labaw sa sero.");
    const alreadyAdded = normalized.find((entry) => entry.productId === item.productId);
    const qty = item.qty + (alreadyAdded ? alreadyAdded.qty : 0);
    if (qty > product.stock) throw new Error(`Kulang ang ${product.name} ${product.size} nga stock.`);
    if (alreadyAdded) alreadyAdded.qty = qty;
    else normalized.push({ productId: product.id, qty, price: product.price });
  }

  const sale = {
    id: createId("sale"),
    date: new Date().toISOString(),
    storeId,
    items: normalized,
    total: normalized.reduce((sum, item) => sum + item.qty * item.price, 0),
    paymentType
  };
  for (const item of normalized) {
    const product = state.products.find((entry) => entry.id === item.productId);
    product.stock -= item.qty;
    state.movements.push({ id: createId("move"), date: sale.date, productId: item.productId, type: "out", qty: item.qty, note: `Baligya ngadto sa ${store.name}` });
  }
  state.sales.push(sale);
  return sale;
}
