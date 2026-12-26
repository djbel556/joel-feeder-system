//Returns the start and end dates for a daily or weekly report period (petsa sa report)
export function getPeriodRange(period, now = new Date()) {
  const start = new Date(now);
  start.setHours(0, 0, 0, 0);
  if (period === "week") start.setDate(start.getDate() - start.getDay());
  const end = new Date(start);
  end.setDate(end.getDate() + (period === "week" ? 7 : 1));
  return { start, end };
}
//Summarizes total sales, cash, utang, payments, and units sold within the period (total sa halin ug bayad)
export function summarize(state, period, now = new Date()) {
  const { start, end } = getPeriodRange(period, now);
  const inRange = (entry) => {
    const date = new Date(entry.date);
    return date >= start && date < end;
  };
  const sales = state.sales.filter(inRange);
  const payments = state.payments.filter(inRange);
  const unitsByProduct = new Map();
  for (const sale of sales) {
    for (const item of sale.items) unitsByProduct.set(item.productId, (unitsByProduct.get(item.productId) || 0) + item.qty);
  }
  return {
    salesTotal: sales.reduce((sum, sale) => sum + sale.total, 0),
    cashTotal: sales.filter((sale) => sale.paymentType === "cash").reduce((sum, sale) => sum + sale.total, 0),
    utangTotal: sales.filter((sale) => sale.paymentType === "utang").reduce((sum, sale) => sum + sale.total, 0),
    paymentsTotal: payments.reduce((sum, payment) => sum + payment.amount, 0),
    salesCount: sales.length,
    unitsByProduct
  };
}
