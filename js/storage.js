const STORAGE_KEY = "joel-feeder-state-v1";
//Generates a unique ID using a prefix, timestamp, and random string
export function createId(prefix = "id") {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

export function emptyState() {
  return { products: [], stores: [], sales: [], payments: [], movements: [] };
}
//Loads and validates saved application data from localStorage (kuhaon ang nasave nga datos)
export function loadState() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (!saved) return emptyState();

  try {
    const state = JSON.parse(saved);
    for (const key of ["products", "stores", "sales", "payments", "movements"]) {
      if (!Array.isArray(state[key])) throw new Error(`Saved data is missing "${key}".`);
    }
    return state;
  } catch (error) {
    console.error("Could not read saved Joel Feeder data.", error);
    throw new Error("Dili mabasa ang na-save nga datos. Ayaw pag-load og sample data aron dili mapulihan ang naa na.");
  }
}
//Saves the current application state into localStorage (i-save ang datas sa storage)
export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error("Could not save Joel Feeder data.", error);
    throw new Error("Wala na-save ang kausaban. Susiha ang storage sa phone ug sulayi pag-usab.");
  }
}
//Builds sample products, stores, sales, and payments for testing (sample nga datas para sa testing)
export function makeSampleState() {
  const today = new Date();
  const date = (daysAgo) => {
    const value = new Date(today);
    value.setDate(value.getDate() - daysAgo);
    return value.toISOString();
  };
  const products = [
    { id: "p-pepsi-1", name: "Pepsi", brand: "Pepsi", size: "1 L", price: 42, stock: 36, lowStockLevel: 8 },
    { id: "p-pepsi-15", name: "Pepsi", brand: "Pepsi", size: "1.5 L", price: 58, stock: 22, lowStockLevel: 6 },
    { id: "p-7up-1", name: "7up", brand: "7up", size: "1 L", price: 42, stock: 5, lowStockLevel: 8 },
    { id: "p-7up-15", name: "7up", brand: "7up", size: "1.5 L", price: 58, stock: 14, lowStockLevel: 6 }
  ];
  const stores = [
    { id: "s-mabuhay", name: "Mabuhay Store", barangay: "San Isidro" },
    { id: "s-rosa", name: "Aling Rosa's Store", barangay: "Poblacion" },
    { id: "s-corner", name: "Corner Sari-Sari", barangay: "Maligaya" },
    { id: "s-jun", name: "Jun's Mini Mart", barangay: "San Roque" },
    { id: "s-lorna", name: "Lorna Store", barangay: "Bagong Silang" },
    { id: "s-market", name: "Market Store", barangay: "Poblacion" },
    { id: "s-nanay", name: "Nanay Beth Store", barangay: "San Isidro" },
    { id: "s-tindahan", name: "Tindahan ni Nena", barangay: "Maligaya" }
  ];
  const sales = [
    { id: "sale-sample-1", date: date(0), storeId: stores[0].id, items: [{ productId: products[0].id, qty: 4, price: 42 }, { productId: products[2].id, qty: 2, price: 42 }], total: 252, paymentType: "utang" },
    { id: "sale-sample-2", date: date(0), storeId: stores[1].id, items: [{ productId: products[1].id, qty: 3, price: 58 }], total: 174, paymentType: "cash" },
    { id: "sale-sample-3", date: date(1), storeId: stores[0].id, items: [{ productId: products[3].id, qty: 5, price: 58 }], total: 290, paymentType: "utang" },
    { id: "sale-sample-4", date: date(3), storeId: stores[2].id, items: [{ productId: products[0].id, qty: 6, price: 42 }], total: 252, paymentType: "utang" },
    { id: "sale-sample-5", date: date(5), storeId: stores[3].id, items: [{ productId: products[2].id, qty: 4, price: 42 }], total: 168, paymentType: "cash" }
  ];
  const payments = [
    { id: "payment-sample-1", date: date(0), storeId: stores[0].id, amount: 100 },
    { id: "payment-sample-2", date: date(2), storeId: stores[0].id, amount: 80 },
    { id: "payment-sample-3", date: date(1), storeId: stores[2].id, amount: 100 }
  ];
  const movements = sales.flatMap((sale) => sale.items.map((item, index) => ({
    id: `movement-${sale.id}-${index}`,
    date: sale.date,
    productId: item.productId,
    type: "out",
    qty: item.qty,
    note: `Baligya ngadto sa ${stores.find((store) => store.id === sale.storeId).name}`
  })));
  return { products, stores, sales, payments, movements };
}
