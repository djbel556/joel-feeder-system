Joel Feeder Stock, Baligya ug Utang Monitor

A mobile-first Progressive Web App (PWA) designed for Joel Feeder, a local wholesale beverage distributor (Pepsi and 7Up in 1L and 1.5L bottles). Built for IT101 – Human-Computer Interaction (AY 2026–2027) at Caraga State University.

Live Prototype: https://joel-feeder-system.vercel.app/

Project Description & Objectives
Joel Feeder previously relied on paper notebooks and memory to track bottle inventory, store sales, and credit (utang) collections. This prototype digitizes the daily workflow into a simple, offline-capable phone interface tailored for the owner.

Objectives:
• Provide an immediate stock-first overview of remaining bottles and low-stock warnings.
• Simplify sales logging (Bag-ong Baligya) with automatic stock deduction and Cash/Utang tagging.
• Prevent calculation errors by dynamically computing each store's utang balance from sales minus payments.
• Generate instant daily and weekly summary reports (Mga report).
• Use familiar Cebuano/Bisaya labels alongside English terms (Home, Stock) with large, thumb-friendly touch targets.


Technologies & Tools Used:
• Frontend: HTML5, CSS3, Vanilla JavaScript (ES Modules)
• Storage: Browser localStorage (joel-feeder-state-v1)
• Offline / PWA: Web App Manifest (manifest.json) and Service Worker (service-worker.js, cache-first strategy)
• Hosting & Version Control: Git, GitHub, Vercel


Installation & Setup Instructions:
Because this project uses ES Modules and a Service Worker, do not open index.html directly as a local file (file:///). Run it through a local HTTP server instead:

1. Clone or download this repository from https://github.com/djbel556/joel-feeder-system.
2. Open the project folder in Visual Studio Code.
3. Install the Live Server extension (if not already installed).
4. Right-click index.html and select "Open with Live Server".
5. Open the local URL shown in your browser (usually http://127.0.0.1:5500/).

Alternatively, visit the deployed HTTPS link on Vercel directly from any smartphone or desktop browser.


How to Run & Use the Application:

1. Load Demo Data: On the initial empty screen, tap "Load sample data" to populate fictional products, barangay stores, sales, and payments.
2. Home: View remaining bottle counts (Nabilin stock), low-stock warnings, today's sales total, and total unpaid utang. Use the quick-action buttons to restock, sell, or log a payment.
3. Stock: Add newly delivered bottles (Dugang Stock), correct physical counts with a required reason (Itul-id ang ihap), update prices, or archive/restore products.
4. Bag-ong Baligya (Sales): Select an active store, add products to the cart, choose Cash or Utang, confirm the total, and save. Stock is deducted automatically.
5. Uban pa -> Utang: View stores ranked from highest unpaid balance to lowest, inspect combined sale/payment history, and record partial or full payments (overpayments are blocked).
6. Uban pa -> Mga report: Toggle between daily and weekly summaries showing total sales, cash vs. utang, payments collected, units sold per product, and remaining stock.


Group Members & Contributions
1. Darren Jay L. Belamala — Project Lead, Client Interview & Requirements Gathering, Co-Developer
      Modules: UI Layout, Home Dashboard, Stock & Sales Modules (index.html, css/style.css, js/inventory.js, js/sales.js)
2. Zoriel Banquil — Documentation Lead, Owner Evaluation Coordinator, Co-Developer
      Modules: Utang Ledger, Daily/Weekly Reporting, Data Persistence & Offline Caching (js/debtors.js, js/reports.js, js/storage.js, service-worker.js)

Notes & Limitations
All records are stored locally in the browser using fictional sample data for demonstration purposes. There is no backend server, user login, or cloud sync in this prototype.
