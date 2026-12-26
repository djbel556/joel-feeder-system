import { createId } from "./storage.js";

// Calculates the remaining utang balance for a specific store
export function getStoreBalance(state, storeId) {
  const creditSales = state.sales
    .filter((sale) => sale.storeId === storeId && sale.paymentType === "utang")
    .reduce((sum, sale) => sum + sale.total, 0);
  const payments = state.payments
    .filter((payment) => payment.storeId === storeId)
    .reduce((sum, payment) => sum + payment.amount, 0);
  return Math.max(0, creditSales - payments);
}
//Validates and records a new debt payment for a store
export function recordPayment(state, storeId, amount) {
  if (!state.stores.some((store) => store.id === storeId)) throw new Error("Pilia ang tindahan.");
  if (!Number.isFinite(amount) || amount <= 0) throw new Error("Isulat ang kantidad nga labaw sa sero.");
  const balance = getStoreBalance(state, storeId);
  if (amount > balance) throw new Error(`Dili molapas ang bayad sa utang nga ₱${balance.toFixed(2)}.`);
  const payment = { id: createId("payment"), date: new Date().toISOString(), storeId, amount };
  state.payments.push(payment);
  return payment;
}
