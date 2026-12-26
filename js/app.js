import { loadState, saveState, makeSampleState } from "./storage.js";
import { addProduct, addStock, adjustStock, updatePrice, isLowStock } from "./inventory.js";
import { recordSale } from "./sales.js";
import { getStoreBalance, recordPayment } from "./debtors.js";
import { summarize } from "./reports.js";

const words = {
  home: "Home",
  stock: "Stock",
  sell: "Baligya",
  utang: "Utang",
  reports: "Mga report",
  more: "Uban pa",
  today: "Karong adlawa",
  lowStock: "Hapit na mahurot",
  unpaid: "Wala pa mabayri",
  salesToday: "Baligya karong adlawa",
  newSale: "Bag-ong Baligya",
  addStock: "Dugang Stock",
  newProduct: "Bag-ong produkto",
  productName: "Ngalan sa produkto",
  brand: "Brand",
  size: "Gidak-on / format",
  sellingPrice: "Presyo kada botelya (₱)",
  openingStock: "Pasiunang stock",
  lowStockLevel: "Pahimangno kon moubos sa",
  saveProduct: "I-save ang produkto",
  productSaved: "Na-save ang bag-ong produkto.",
  adjustStock: "Itul-id ang ihap",
  changePrice: "Usba ang presyo",
  currentPrice: "Presyo karon",
  newPrice: "Bag-ong presyo (₱)",
  priceHelp: "Magamit kini sa sunod nga baligya; dili mausab ang karaang baligya.",
  savePrice: "I-save ang presyo",
  store: "Tindahan",
  quantity: "Pila ka botelya?",
  addToSale: "Idugang",
  confirmSale: "I-save ang baligya",
  cash: "Cash",
  credit: "Utang",
  paymentType: "Paagi sa bayad",
  chooseStore: "Pilia ang tindahan",
  chooseProduct: "Pilia ang produkto",
  cart: "Mga gipili",
  total: "Kinatibuk-an",
  recordPayment: "Itala ang bayad",
  amount: "Pila ang bayad?",
  stockCheckNote: "Tan-awa ang stock sa dili pa mosulod sa ihap.",
  noDebt: "Walay utang karon.",
  noStock: "Wala pay produkto.",
  loadSample: "Sulayi ang pananglitan nga datos",
  noSales: "Wala pay baligya. Pislita ang Bag-ong Baligya para magsugod.",
  daily: "Karong adlawa",
  weekly: "Karong semanaha",
  salesTotal: "Kinatibuk-ang baligya",
  cashSales: "Cash",
  creditSales: "Utang",
  paymentsReceived: "Nadawat nga bayad",
  unitsSold: "Mga botelyang nabaligya",
  remainingStock: "Nabiling stock",
  notAvailable: "Wala",
  stockCount: "Ihap karon",
  newCount: "Bag-ong ihap",
  reason: "Ngano nga gitul-id?",
  saveStock: "I-save ang stock",
  history: "Kasaysayan",
  saleSaved: "Na-save ang baligya.",
  paymentSaved: "Na-save ang bayad.",
  stockSaved: "Na-update ang stock.",
  priceSaved: "Nausab na ang presyo. Magamit kini sa sunod nga baligya.",
  archived: "Gi-archive",
  archive: "I-archive",
  restore: "Ibalik",
  manageProducts: "Pagdumala sa produkto",
  manageCustomers: "Pagdumala sa kostomer",
  noActiveProducts: "Walay aktibong produkto.",
  archivedStockHelp: "Mabilin ang stock ug kasaysayan. Ibalik ang produkto aron mabaligya o mausab ang stock.",
  sampleLoaded: "Andam na ang sample data.",
  emptyCart: "Pilia una ang produkto.",
  cancel: "Ayaw ipadayon",
  moreHelp: "Tan-awa ang utang ug report.",
  debtAction: "Bayad sa Utang",
  debtHelp: "Itala ang bayad sa tindahan.",
  addStockHelp: "Isulat ang gidaghanon sa botelya nga nadugang.",
  saleHelp: "Isulat ang bag-ong baligya sa tindahan.",
  noLowStock: "Sakto pa ang stock.",
  sampleNote: "Sulayi una ang pananglitan nga datos.",
  sampleConfirm: "Ilisan ang naa na nga datos og sample data?",
  genericError: "Naay problema. Sulayi pag-usab."
};

let state;
let currentTab = "home";
let cart = [];
let selectedSaleStore = "";
let stockMode = null;
let selectedDebtor = null;
let reportPeriod = "day";
let toastTimer;
const app = document.querySelector("#app");
const toast = document.querySelector("#toast");

const t = (key) => words[key] || key;
const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[char]);
const money = (amount) => new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP" }).format(amount);
const dateTime = (value) => new Intl.DateTimeFormat("en-PH", {
  dateStyle: "short", timeStyle: "short"
}).format(new Date(value));
const storeName = (storeId) => state.stores.find((store) => store.id === storeId)?.name || t("notAvailable");
const activeProducts = () => state.products.filter((product) => !product.archived);
const activeStores = () => state.stores.filter((store) => !store.archived);
const productName = (productId) => {
  const product = state.products.find((entry) => entry.id === productId);
  return product ? `${product.name} ${product.size}` : t("notAvailable");
};
const totalDebt = () => state.stores.reduce((sum, store) => sum + getStoreBalance(state, store.id), 0);

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2800);
}

function persist(message) {
  saveState(state);
  render();
  if (message) showToast(message);
}

function empty(title, message, action = "") {
  return `<div class="empty-state"><strong>${escapeHtml(title)}</strong><p>${escapeHtml(message)}</p>${action}</div>`;
}

function pageHeading(title, subtitle = "") {
  return `<div class="page-heading"><div><h1>${title}</h1>${subtitle ? `<p class="subheading">${subtitle}</p>` : ""}</div></div>`;
}

function renderHome() {
  const todaySummary = summarize(state, "day");
  const stockSummary = state.products.map((product) =>
    `<span class="stock-product-summary">${escapeHtml(product.name)} ${escapeHtml(product.size)}: ${product.stock}${isLowStock(product) ? " ⚠️" : ""}${product.archived ? ` · ${t("archived")}` : ""}</span>`
  ).join("");
  if (state.products.length === 0) {
    return `${pageHeading(t("home"), t("today"))}
      ${empty(t("noStock"), t("sampleNote"), `<button type="button" class="primary-button home-action" data-action="load-sample"><strong>${t("loadSample")}</strong></button>`)}`;
  }
  return `${pageHeading(t("home"), t("today"))}
    <section class="simple-summary" aria-label="Kinatibuk-ang kahimtang">
      <p><span>${t("remainingStock")}</span><strong class="stock-summary">${stockSummary}</strong></p>
      <p><span>${t("salesToday")}</span><strong>${money(todaySummary.salesTotal)}</strong></p>
      <p><span>${t("unpaid")}</span><strong class="owed-text">${money(totalDebt())}</strong></p>
    </section>
    <section class="home-actions" aria-label="Mga pangunang buhaton">
      <div class="home-action-pair">
        <button type="button" class="home-action primary-button" data-action="quick-add-stock"><strong>${t("addStock")}</strong><small>${t("addStockHelp")}</small></button>
        <button type="button" class="home-action secondary-button" data-tab="sell"><strong>${t("newSale")}</strong><small>${t("saleHelp")}</small></button>
      </div>
      <button type="button" class="home-action secondary-button" data-tab="utang"><strong>${t("debtAction")}</strong><small>${t("debtHelp")}</small></button>
    </section>
    ${renderQuickStockDialog()}`;
}

function renderQuickStockDialog() {
  const products = activeProducts();
  if (!products.length) return "";
  return `<dialog id="quick-stock-dialog" class="form-dialog" aria-labelledby="quick-stock-title">
    <form id="quick-stock-form" class="form-card">
      <h2 id="quick-stock-title">${t("addStock")}</h2>
      <div class="field"><label for="quick-stock-product">${t("chooseProduct")}</label><select id="quick-stock-product" name="productId" required><option value="">${t("chooseProduct")}</option>${products.map((product) => `<option value="${escapeHtml(product.id)}">${escapeHtml(product.name)} ${escapeHtml(product.size)} · ${product.stock} ka botelya</option>`).join("")}</select></div>
      <div class="field"><label for="quick-stock-qty">${t("quantity")}</label><input id="quick-stock-qty" name="qty" type="number" min="1" step="1" required></div>
      <div class="button-row"><button type="submit" class="primary-button">${t("saveStock")}</button><button type="button" class="secondary-button" data-action="close-quick-stock">${t("cancel")}</button></div>
    </form>
  </dialog>`;
}

function renderStock() {
  const movements = [...state.movements].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 12);
  const products = activeProducts();
  const productCards = products.map((product) => `
    <div class="list-card stock-card"><div class="list-main"><strong class="stock-product-name">${escapeHtml(product.name)} ${escapeHtml(product.size)}</strong><p>${escapeHtml(product.brand)} · ${money(product.price)}</p><div class="stock-count-line"><strong class="stock-count">${product.stock}</strong><span>ka botelya</span>${isLowStock(product) ? `<span class="badge low">${t("lowStock")}</span>` : ""}</div></div>
    <div class="button-row stock-actions"><button type="button" class="primary-button" data-action="stock-mode" data-mode="in" data-product="${escapeHtml(product.id)}">${t("addStock")}</button><button type="button" class="secondary-button" data-action="stock-mode" data-mode="adjust" data-product="${escapeHtml(product.id)}">${t("adjustStock")}</button></div></div>`).join("");
  const priceManagement = state.products.length ? `
    <details class="section panel manage-products">
      <summary>${t("manageProducts")}</summary>
      <p class="muted">${t("archivedStockHelp")}</p>
      <div class="list">${state.products.map((product) => `
        <div class="manage-row">
          <div><strong>${escapeHtml(product.name)} ${escapeHtml(product.size)}</strong><small>${product.stock} ka botelya · ${product.archived ? t("archived") : money(product.price)}</small></div>
          <div class="manage-row-actions">${product.archived
            ? `<button type="button" class="secondary-button" data-action="restore-product" data-product="${escapeHtml(product.id)}">${t("restore")}</button>`
            : `<button type="button" class="secondary-button" data-action="stock-mode" data-mode="price" data-product="${escapeHtml(product.id)}">${t("changePrice")}</button><button type="button" class="danger-button" data-action="archive-product" data-product="${escapeHtml(product.id)}">${t("archive")}</button>`}
          </div>
        </div>`).join("")}</div>
    </details>` : "";
  let stockForm = "";
  if (stockMode) {
    const product = activeProducts().find((entry) => entry.id === stockMode.productId);
    if (stockMode.mode === "price") {
      stockForm = product ? `<form id="price-form" class="form-card section">
      <h2>${t("changePrice")} · ${escapeHtml(product.name)} ${escapeHtml(product.size)}</h2>
      <input type="hidden" name="productId" value="${escapeHtml(product.id)}">
      <p class="inline-note">${t("currentPrice")}: <strong>${money(product.price)}</strong><br>${t("priceHelp")}</p>
      <div class="field"><label for="new-price">${t("newPrice")}</label><input id="new-price" name="price" type="number" min="0.01" step="0.01" value="${product.price.toFixed(2)}" required></div>
      <div class="button-row"><button type="submit" class="primary-button">${t("savePrice")}</button><button type="button" class="secondary-button" data-action="cancel-stock">${t("cancel")}</button></div>
    </form>` : "";
    } else {
    stockForm = `<dialog id="stock-entry-dialog" class="form-dialog" aria-labelledby="stock-entry-title"><form id="stock-form" class="form-card">
    <h2 id="stock-entry-title">${stockMode.mode === "in" ? t("addStock") : t("adjustStock")}${product ? ` · ${escapeHtml(product.name)} ${escapeHtml(product.size)}` : ""}</h2>
      <input type="hidden" name="mode" value="${escapeHtml(stockMode.mode)}">
      <div class="field"><label for="stock-product">${t("chooseProduct")}</label><select id="stock-product" name="productId" required>${stockMode.productId ? "" : `<option value="">${t("chooseProduct")}</option>`}${activeProducts().map((item) => `<option value="${escapeHtml(item.id)}" ${item.id === stockMode.productId ? "selected" : ""}>${escapeHtml(item.name)} ${escapeHtml(item.size)} · ${item.stock} ka botelya</option>`).join("")}</select></div>
      ${stockMode.mode === "adjust" && product ? `<p class="inline-note">${t("stockCount")}: <strong>${product.stock}</strong></p>` : ""}
      <div class="field"><label for="stock-qty">${stockMode.mode === "in" ? t("quantity") : t("newCount")}</label><input id="stock-qty" name="qty" type="number" min="${stockMode.mode === "in" ? "1" : "0"}" step="1" required></div>
      ${stockMode.mode === "adjust" ? `<div class="field"><label for="stock-note">${t("reason")}</label><input id="stock-note" name="note" maxlength="120" required></div>` : ""}
      <div class="button-row"><button type="submit" class="primary-button">${t("saveStock")}</button><button type="button" class="secondary-button" data-action="cancel-stock">${t("cancel")}</button></div>
    </form></dialog>`;
    }
  }
  const movementRows = movements.map((movement) => `<div class="history-item"><strong>${escapeHtml(productName(movement.productId))} · ${movement.type === "in" ? "+" : ""}${movement.qty}</strong><p>${escapeHtml(movement.note)} · ${dateTime(movement.date)}</p></div>`).join("");
  const stockContent = products.length
    ? `<div class="list">${productCards}</div>`
    : state.products.length
      ? empty(t("noActiveProducts"), t("archivedStockHelp"))
      : empty(t("noStock"), t("sampleNote"), `<button type="button" class="primary-button" data-action="load-sample">${t("loadSample")}</button>`);
  const movementHistory = state.products.length
    ? `<section class="section panel"><div class="section-title"><h2>Kasaysayan sa stock</h2></div>${movementRows || `<p class="muted">${t("history")}: —</p>`}</section>`
    : "";
  return `${pageHeading(t("stock"))}
    <button type="button" class="primary-button full section" data-action="new-product">${t("newProduct")}</button>
    ${stockContent}${stockForm}${renderNewProductDialog()}${movementHistory}${priceManagement}`;
}

function renderNewProductDialog() {
  return `<dialog id="new-product-dialog" class="form-dialog" aria-labelledby="new-product-title">
    <form id="new-product-form" class="form-card">
      <h2 id="new-product-title">${t("newProduct")}</h2>
      <div class="field"><label for="product-name">${t("productName")}</label><input id="product-name" name="name" maxlength="80" autocomplete="off" required></div>
      <div class="field"><label for="product-brand">${t("brand")}</label><input id="product-brand" name="brand" maxlength="80" autocomplete="off" required></div>
      <div class="field"><label for="product-size">${t("size")}</label><input id="product-size" name="size" maxlength="40" placeholder="Pananglitan: 1 L" required></div>
      <div class="field"><label for="product-price">${t("sellingPrice")}</label><input id="product-price" name="price" type="number" min="0.01" step="0.01" required></div>
      <div class="field"><label for="product-stock">${t("openingStock")}</label><input id="product-stock" name="stock" type="number" min="0" step="1" value="0" required></div>
      <div class="field"><label for="product-low-stock">${t("lowStockLevel")}</label><input id="product-low-stock" name="lowStockLevel" type="number" min="0" step="1" value="5" required></div>
      <div class="button-row"><button type="submit" class="primary-button">${t("saveProduct")}</button><button type="button" class="secondary-button" data-action="cancel-new-product">${t("cancel")}</button></div>
    </form>
  </dialog>`;
}

function renderSell() {
  const products = activeProducts();
  const stores = activeStores();
  if (!products.length || !stores.length) {
    const action = products.length
      ? `<button type="button" class="secondary-button" data-tab="more">${t("manageCustomers")}</button>`
      : `<button type="button" class="secondary-button" data-tab="stock">${t("stock")}</button>`;
    const message = products.length
      ? "Ibalik ang usa ka kostomer aron makasugod og baligya."
      : t("archivedStockHelp");
    return `${pageHeading(t("sell"))}${empty(t("notAvailable"), message, action)}`;
  }
  const cartTotal = cart.reduce((sum, item) => {
    const product = state.products.find((entry) => entry.id === item.productId);
    return sum + (product ? product.price * item.qty : 0);
  }, 0);
  const cartRows = cart.map((item, index) => {
    const product = state.products.find((entry) => entry.id === item.productId);
    return product ? `<div class="cart-line"><span>${escapeHtml(product.name)} ${escapeHtml(product.size)} × ${item.qty}</span><span>${money(product.price * item.qty)} <button type="button" class="text-button" data-action="remove-cart" data-index="${index}" aria-label="Tangtanga ang produkto">×</button></span></div>` : "";
  }).join("");
  return `${pageHeading(t("sell"), t("newSale"))}
    <form id="add-cart-form" class="form-card">
      <div class="field"><label for="sale-store">${t("store")}</label><select id="sale-store" name="storeId" required><option value="">${t("chooseStore")}</option>${stores.map((store) => `<option value="${escapeHtml(store.id)}" ${store.id === selectedSaleStore ? "selected" : ""}>${escapeHtml(store.name)} · ${escapeHtml(store.barangay)}</option>`).join("")}</select></div>
      <div class="item-row">
        <label for="sale-product">${t("chooseProduct")}</label>
        <label for="sale-qty">${t("quantity")}</label>
        <select id="sale-product" name="productId" required><option value="">${t("chooseProduct")}</option>${products.map((product) => `<option value="${escapeHtml(product.id)}">${escapeHtml(product.name)} ${escapeHtml(product.size)} · ${product.stock} ka botelya · ${money(product.price)}</option>`).join("")}</select>
        <input id="sale-qty" name="qty" type="number" min="1" step="1" required>
        <small id="sale-qty-hint" class="muted">Pilia ang produkto aron makita ang pinakadaghan nga botelya nga mapalit.</small>
        <button type="submit" class="primary-button">${t("addToSale")}</button>
      </div>
      <p class="inline-note">${t("stockCheckNote")}</p>
    </form>
    <section class="section panel"><h2>${t("cart")}</h2>${cartRows || `<p class="muted">${t("emptyCart")}</p>`}<div class="cart-total"><span>${t("total")}</span><span>${money(cartTotal)}</span></div>
      <div class="field spacer-top"><span class="field-label">${t("paymentType")}</span><div class="radio-group"><label class="radio-option"><input type="radio" name="paymentType" value="cash" checked>${t("cash")}</label><label class="radio-option"><input type="radio" name="paymentType" value="utang">${t("credit")}</label></div></div>
      <button type="button" class="primary-button full spacer-top" data-action="save-sale" ${cart.length ? "" : "disabled"}>${t("confirmSale")}</button>
    </section>`;
}

function renderDebtors() {
  const stores = state.stores.map((store) => ({ ...store, balance: getStoreBalance(state, store.id) })).filter((store) => store.balance > 0).sort((a, b) => b.balance - a.balance);
  const selected = stores.find((store) => store.id === selectedDebtor);
  const rows = stores.map((store) => `<button type="button" class="list-card" data-action="open-debtor" data-store="${escapeHtml(store.id)}" style="width:100%;text-align:left"><div class="list-main"><strong>${escapeHtml(store.name)}</strong><p>${escapeHtml(store.barangay)}</p></div><div class="list-value"><span class="badge owed">${money(store.balance)}</span></div></button>`).join("");
  let detail = "";
  if (selected) {
    const entries = [
      ...state.sales.filter((sale) => sale.storeId === selected.id && sale.paymentType === "utang").map((sale) => ({ type: "sale", date: sale.date, amount: sale.total })),
      ...state.payments.filter((payment) => payment.storeId === selected.id).map((payment) => ({ type: "payment", date: payment.date, amount: payment.amount }))
    ].sort((a, b) => new Date(b.date) - new Date(a.date));
    detail = `<section class="section panel"><div class="section-title"><div><h2>${escapeHtml(selected.name)}</h2><p class="subheading">${escapeHtml(selected.barangay)} · ${t("unpaid")}: <strong class="owed-text">${money(selected.balance)}</strong></p></div></div>
      <form id="payment-form" class="form-card"><input type="hidden" name="storeId" value="${escapeHtml(selected.id)}"><div class="field"><label for="payment-amount">${t("amount")}</label><input id="payment-amount" name="amount" type="number" min="0.01" max="${selected.balance}" step="0.01" required></div><button type="submit" class="primary-button">${t("recordPayment")}</button></form>
      <div class="section"><h3>${t("history")}</h3>${entries.map((entry) => `<div class="history-item"><strong>${entry.type === "sale" ? `${t("credit")} +${money(entry.amount)}` : `Bayad −${money(entry.amount)}`}</strong><p>${dateTime(entry.date)}</p></div>`).join("")}</div></section>`;
  }
  return `${pageHeading(t("utang"), t("unpaid"))}
    ${stores.length ? `<div class="list">${rows}</div>${detail}` : empty(t("noDebt"), "Mugawas dinhi ang mga wala pa mabayri.")}`;
}

function renderReports() {
  const summary = summarize(state, reportPeriod);
  const unitRows = [...summary.unitsByProduct.entries()].map(([id, qty]) => `<div class="list-card"><div class="list-main"><strong>${escapeHtml(productName(id))}</strong></div><div class="list-value">${qty}</div></div>`).join("");
  const products = state.products.map((product) => `<div class="list-card"><div class="list-main"><strong>${escapeHtml(product.name)} ${escapeHtml(product.size)}</strong>${product.archived ? `<p>${t("archived")}</p>` : ""}</div><div class="list-value">${product.stock}</div></div>`).join("");
  return `${pageHeading(t("reports"), "Kinatibuk-ang baligya ug bayad")}
    <div class="filter-row"><button type="button" class="filter-button ${reportPeriod === "day" ? "selected" : ""}" data-action="report-period" data-period="day">${t("daily")}</button><button type="button" class="filter-button ${reportPeriod === "week" ? "selected" : ""}" data-action="report-period" data-period="week">${t("weekly")}</button></div>
    <div class="stats-grid">
      <div class="stat-card"><span class="stat-label">${t("salesTotal")}</span><strong class="stat-value">${money(summary.salesTotal)}</strong></div>
      <div class="stat-card"><span class="stat-label">${t("cashSales")}</span><strong class="stat-value">${money(summary.cashTotal)}</strong></div>
      <div class="stat-card"><span class="stat-label">${t("creditSales")}</span><strong class="stat-value">${money(summary.utangTotal)}</strong></div>
      <div class="stat-card"><span class="stat-label">${t("paymentsReceived")}</span><strong class="stat-value">${money(summary.paymentsTotal)}</strong></div>
      <div class="stat-card debt"><span class="stat-label">${t("unpaid")}</span><strong class="stat-value">${money(totalDebt())}</strong></div>
      <div class="stat-card"><span class="stat-label">Pila ka baligya</span><strong class="stat-value">${summary.salesCount}</strong></div>
    </div>
    <section class="section"><div class="section-title"><h2>${t("unitsSold")}</h2></div><div class="list">${unitRows || empty("Wala pay nabaligya", t("noSales"))}</div></section>
    <section class="section"><div class="section-title"><h2>${t("remainingStock")}</h2></div><div class="list">${products || empty(t("noStock"), t("sampleNote"))}</div></section>`;
}

function renderMore() {
  const storeRows = state.stores.map((store) => {
    const balance = getStoreBalance(state, store.id);
    const archived = store.archived === true;
    const action = archived
      ? `<button type="button" class="secondary-button" data-action="restore-store" data-store="${escapeHtml(store.id)}">${t("restore")}</button>`
      : `<button type="button" class="danger-button" data-action="archive-store" data-store="${escapeHtml(store.id)}" ${balance > 0 ? "disabled" : ""}>${t("archive")}</button>`;
    return `<div class="manage-row">
      <div><strong>${escapeHtml(store.name)}</strong><small>${escapeHtml(store.barangay)} · ${archived ? t("archived") : `${t("unpaid")}: ${money(balance)}`}</small></div>
      <div class="manage-row-actions">${action}</div>
    </div>`;
  }).join("");
  return `${pageHeading(t("more"), t("moreHelp"))}
    <section class="home-actions">
      <button type="button" class="home-action secondary-button" data-tab="utang"><strong>${t("utang")}</strong><small>${t("debtAction")}</small></button>
      <button type="button" class="home-action secondary-button" data-tab="reports"><strong>${t("reports")}</strong><small>Tan-awa ang baligya karong adlawa o semanaha.</small></button>
    </section>
    <details class="section panel manage-customers">
      <summary>${t("manageCustomers")}</summary>
      <p class="muted">I-archive lang ang kostomer kon nabayran na ang tanang utang. Mabilin ang kasaysayan sa baligya ug bayad.</p>
      <div class="list">${storeRows || `<p class="muted">Wala pay kostomer.</p>`}</div>
    </details>
    ${state.products.length === 0 ? `<section class="section">${empty(t("noStock"), t("sampleNote"), `<button type="button" class="primary-button home-action" data-action="load-sample"><strong>Sulayi ang sample data</strong></button>`)}</section>` : ""}`;
}

function render() {
  document.querySelectorAll(".nav-item").forEach((button) => {
    const selected = button.dataset.tab === currentTab;
    button.classList.toggle("active", selected);
    button.setAttribute("aria-current", selected ? "page" : "false");
    button.querySelector("small").textContent = t(button.dataset.tab);
  });
  const pages = { home: renderHome, stock: renderStock, sell: renderSell, utang: renderDebtors, reports: renderReports, more: renderMore };
  app.innerHTML = pages[currentTab]();
}

function goTo(tab) {
  if (!tab || !(tab in words) && !["home", "stock"].includes(tab)) return;
  if (tab === currentTab) return;
  window.history.pushState({ tab }, "", window.location.href);
  currentTab = tab;
  render();
  app.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function handleError(error) {
  console.error(error);
  showToast(error instanceof Error ? error.message : t("genericError"));
}

document.addEventListener("click", (event) => {
  const tabButton = event.target.closest("[data-tab]");
  if (tabButton) {
    event.preventDefault();
    goTo(tabButton.dataset.tab);
    return;
  }
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action } = button.dataset;
  try {
    if (action === "load-sample") {
      if (state.products.length && !window.confirm(t("sampleConfirm"))) return;
      state = makeSampleState();
      cart = [];
      persist(t("sampleLoaded"));
    } else if (action === "quick-add-stock") {
      if (!activeProducts().length) {
        stockMode = null;
        goTo("stock");
        return;
      }
      const dialog = app.querySelector("#quick-stock-dialog");
      dialog?.showModal();
      dialog?.querySelector("#quick-stock-product")?.focus();
    } else if (action === "new-product") {
      const dialog = app.querySelector("#new-product-dialog");
      dialog?.showModal();
      dialog?.querySelector("#product-name")?.focus();
    } else if (action === "cancel-new-product") {
      app.querySelector("#new-product-dialog")?.close();
    } else if (action === "close-quick-stock") {
      app.querySelector("#quick-stock-dialog")?.close();
    } else if (action === "stock-mode") {
      stockMode = { mode: button.dataset.mode, productId: button.dataset.product };
      render();
      if (stockMode.mode === "price") {
        document.querySelector("#new-price")?.focus();
      } else {
        const dialog = app.querySelector("#stock-entry-dialog");
        dialog?.addEventListener("cancel", () => { stockMode = null; }, { once: true });
        dialog?.showModal();
        dialog?.querySelector("#stock-qty")?.focus();
      }
    } else if (action === "archive-product") {
      const product = state.products.find((entry) => entry.id === button.dataset.product);
      if (!product || product.archived) throw new Error(t("notAvailable"));
      if (cart.some((item) => item.productId === product.id)) throw new Error("Tangtanga una kini sa kasamtangang baligya.");
      const confirmation = `I-archive ang ${product.name} ${product.size}? Mabilin ang ${product.stock} ka botelya nga stock; walay write-off nga itala.`;
      if (!window.confirm(confirmation)) return;
      product.archived = true;
      if (stockMode?.productId === product.id) stockMode = null;
      persist("Na-archive ang produkto. Mabilin ang stock ug kasaysayan niini.");
    } else if (action === "restore-product") {
      const product = state.products.find((entry) => entry.id === button.dataset.product);
      if (!product || !product.archived) throw new Error(t("notAvailable"));
      product.archived = false;
      persist("Naibalik ang produkto.");
    } else if (action === "archive-store") {
      const store = state.stores.find((entry) => entry.id === button.dataset.store);
      if (!store || store.archived) throw new Error(t("notAvailable"));
      const balance = getStoreBalance(state, store.id);
      if (balance > 0) throw new Error(`Bayri una ang utang nga ${money(balance)} sa dili pa i-archive ang kostomer.`);
      if (cart.length && selectedSaleStore === store.id) throw new Error("Humanon o kanselahon una ang kasamtangang baligya.");
      if (!window.confirm(`I-archive si ${store.name}? Mabilin ang tanang kasaysayan sa baligya ug bayad.`)) return;
      store.archived = true;
      persist("Na-archive ang kostomer. Mabilin ang kasaysayan niini.");
    } else if (action === "restore-store") {
      const store = state.stores.find((entry) => entry.id === button.dataset.store);
      if (!store || !store.archived) throw new Error(t("notAvailable"));
      store.archived = false;
      persist("Naibalik ang kostomer.");
    } else if (action === "cancel-stock") {
      app.querySelector("#stock-entry-dialog")?.close();
      stockMode = null;
      render();
    } else if (action === "remove-cart") {
      cart.splice(Number(button.dataset.index), 1);
      render();
    } else if (action === "save-sale") {
      const storeId = document.querySelector("#sale-store")?.value;
      const paymentType = document.querySelector('input[name="paymentType"]:checked')?.value;
      if (!storeId) throw new Error(t("chooseStore"));
      if (!cart.length) throw new Error(t("emptyCart"));
      const total = cart.reduce((sum, item) => {
        const product = state.products.find((entry) => entry.id === item.productId);
        return sum + (product ? product.price * item.qty : 0);
      }, 0);
      const label = paymentType === "utang" ? t("credit") : t("cash");
      if (!window.confirm(`${t("confirmSale")}: ${money(total)} · ${label}?`)) return;
      recordSale(state, { storeId, items: cart, paymentType });
      cart = [];
      selectedSaleStore = "";
      currentTab = "home";
      window.history.replaceState({ tab: currentTab }, "", window.location.href);
      persist(t("saleSaved"));
    } else if (action === "open-debtor") {
      selectedDebtor = button.dataset.store;
      render();
    } else if (action === "report-period") {
      reportPeriod = button.dataset.period;
      render();
    }
  } catch (error) {
    handleError(error);
  }
});

document.addEventListener("change", (event) => {
  if (event.target.id !== "sale-product") return;
  const product = activeProducts().find((entry) => entry.id === event.target.value);
  const quantity = document.querySelector("#sale-qty");
  const hint = document.querySelector("#sale-qty-hint");
  if (!quantity || !hint) return;
  if (!product) {
    quantity.removeAttribute("max");
    hint.textContent = "Pilia ang produkto aron makita ang pinakadaghan nga botelya nga mapalit.";
    return;
  }
  const alreadyInCart = cart.filter((item) => item.productId === product.id).reduce((sum, item) => sum + item.qty, 0);
  const remaining = Math.max(0, product.stock - alreadyInCart);
  quantity.max = String(remaining);
  hint.textContent = `Pinakadaghan: ${remaining} ka botelya.`;
});

document.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.target;
  const data = new FormData(form);
  try {
    if (form.id === "add-cart-form") {
      const productId = data.get("productId");
      selectedSaleStore = String(data.get("storeId") || "");
      const qty = Number(data.get("qty"));
      const product = state.products.find((entry) => entry.id === productId);
      const existingQty = cart.filter((item) => item.productId === productId).reduce((sum, item) => sum + item.qty, 0);
      if (!product) throw new Error(t("chooseProduct"));
      if (!Number.isInteger(qty) || qty < 1) throw new Error("Ang gidaghanon kinahanglan tibuok nga numero nga labaw sa sero.");
      if (existingQty + qty > product.stock) throw new Error(`Kulang ang ${product.name} ${product.size} nga stock.`);
      const storeSelect = document.querySelector("#sale-store");
      if (!storeSelect.value) throw new Error(t("chooseStore"));
      cart.push({ productId, qty });
      render();
    } else if (form.id === "quick-stock-form") {
      addStock(state, String(data.get("productId") || ""), Number(data.get("qty")));
      persist(t("stockSaved"));
    } else if (form.id === "new-product-form") {
      addProduct(state, {
        name: String(data.get("name") || ""),
        brand: String(data.get("brand") || ""),
        size: String(data.get("size") || ""),
        price: Number(data.get("price")),
        stock: Number(data.get("stock")),
        lowStockLevel: Number(data.get("lowStockLevel"))
      });
      persist(t("productSaved"));
    } else if (form.id === "stock-form") {
      const productId = data.get("productId");
      const qty = Number(data.get("qty"));
      if (data.get("mode") === "in") addStock(state, productId, qty);
      else adjustStock(state, productId, qty, String(data.get("note") || ""));
      stockMode = null;
      persist(t("stockSaved"));
    } else if (form.id === "price-form") {
      updatePrice(state, String(data.get("productId") || ""), Number(data.get("price")));
      stockMode = null;
      persist(t("priceSaved"));
    } else if (form.id === "payment-form") {
      const storeId = data.get("storeId");
      const amount = Number(data.get("amount"));
      if (!window.confirm(`${t("recordPayment")}: ${money(amount)}?`)) return;
      recordPayment(state, storeId, amount);
      persist(t("paymentSaved"));
    }
  } catch (error) {
    handleError(error);
  }
});

window.addEventListener("popstate", (event) => {
  const tab = event.state?.tab;
  currentTab = tab && (tab in words || ["home", "stock"].includes(tab)) ? tab : "home";
  render();
});

try {
  state = loadState();
  window.history.replaceState({ tab: currentTab }, "", window.location.href);
  render();
} catch (error) {
  app.innerHTML = `<section class="empty-state"><strong>Dili mabuksan ang na-save nga datos</strong><p>${escapeHtml(error.message)}</p></section>`;
}

if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
  navigator.serviceWorker.register("./service-worker.js").catch((error) => console.error("Service worker registration failed.", error));
}
