# SnackFlow ERP: Order-to-Audit System for Small Food Manufacturer
**Centre for Digital Infrastructure, NIT Tiruchirappalli**  
**Applicant Submission:** Full Stack Developer Shortlisting Task

---

## 1. Quick Start & Setup

### Prerequisites
- Node.js $\ge$ v18.0.0 (Tested on Node.js v20.18.0)
- npm $\ge$ 9.0.0

### Run Locally (Single Command)
```bash
# 1. Clone / Navigate to project
cd snackflow-erp

# 2. Install dependencies (pure JS/WASM, zero native C++ compilation needed!)
npm install

# 3. Seed initial master data & run automated benchmark test
npm test

# 4. Start the live ERP application
npm start
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

## 2. Technology Stack & Rationale

- **Runtime & Backend:** Node.js + Express. Light, fast, ubiquitous, and ideal for micro-ERP services.
- **Database Engine:** `sql.js` (WebAssembly SQLite). Pure JavaScript and WebAssembly compiled SQLite engine. It provides **real relational SQL** with tables, foreign key constraints, indexes, and disk persistence to `snackflow.sqlite`, with zero dependency on platform-specific C++ build tools (such as Visual Studio C++ on Windows).
- **Frontend:** Responsive Single-Page Application (Tailwind CSS, FontAwesome, Vanilla ES6). Fast load times (<200ms) with zero bundling build step required. Fits smartphones for field salesmen, floor tablets for supervisors, and multi-column desktop layouts for factory admins and auditors.
- **Reporting & Compliance:** In-app CSV exporter, formatted printable GST Tax Invoices (PDF view), and Tally-compatible XML voucher generator.

---

## 3. Section 5 Benchmark Results & Verification Table

Every submission must demonstrate Section 5. SnackFlow ERP reproduces the benchmark with 100% precision:

| # | Check / Metric | Benchmark Expected | SnackFlow ERP Actual | Result | Explanation / Derivation |
|---|---|---|---|---|---|
| 1 | **Flour Closing Balance** | 120 kg | **120 kg** | **PASS** | Opening: 100 kg + Purchase: 60 kg − Production Issue: 40 kg = 120 kg |
| 2 | **Oil Closing Balance** | 19.5 L | **19.5 L** | **PASS** | Opening: 30 L − Production Issue: 10.5 L = 19.5 L |
| 3 | **Pouches Closing Balance** | 306 pcs | **306 pcs** | **PASS** | Opening: 500 − Consumed: 194 (188 good + 6 damaged) = 306 pcs |
| 4 | **Finished Goods after Run** | 238 packets | **238 packets** | **PASS** | Opening: 50 packets + Actual Good Output: 188 packets = 238 packets |
| 5 | **Finished Goods after Retailer A Dispatch** | 88 packets | **88 packets** | **PASS** | 238 packets − Dispatched: 150 packets = 88 packets |
| 6 | **Yield Variance** | −6%, flagged | **−6.0% (FLAGGED)** | **PASS** | $(188 - 200) / 200 = -6.0\%$; exceeds $\pm 3\%$ tolerance $\rightarrow$ flagged |
| 7 | **Oil Consumption Variance** | +5%, flagged | **+5.0% (FLAGGED)** | **PASS** | $(10.5 - 10.0) / 10.0 = +5.0\%$; exceeds $\pm 3\%$ tolerance $\rightarrow$ flagged |
| 8 | **Retailer A Tax Invoice** | ₹7,500 taxable + ₹187.50 CGST + ₹187.50 SGST = ₹7,875 | **₹7,500.00 + ₹187.50 CGST + ₹187.50 SGST = ₹7,875.00** | **PASS** | 150 pkts $\times$ ₹50 = ₹7,500. Intra-state supply (TN to TN): CGST 2.5% + SGST 2.5% |
| 9 | **Retailer A Outstanding** | ₹3,875 | **₹3,875.00** | **PASS** | Invoice: ₹7,875.00 − Payment: ₹4,000.00 = ₹3,875.00 |
| 10 | **Distributor B Order Check** | Shortage of 32 packets flagged; IGST applies | **Shortage of 32 packets flagged; IGST 5% applied** | **PASS** | 120 pkts ordered vs 88 available $\rightarrow$ shortage = 32 pkts. Inter-state (TN to Karnataka) $\rightarrow$ IGST 5% |
| 11 | **Cost per Packet with Overheads** | Stated figure with method & overhead rule | **₹31.14 / packet (37.72% margin)** | **PASS** | Weighted Avg Materials (₹4,055) + Overheads (Labour ₹1,200 + Power ₹600 = ₹1,800) = ₹5,855 / 188 pkts = ₹31.14 |

---

## 4. Features Built Against Section 6 Tiers

### Must-Haves (100% Implemented)
- [x] **Role-Based Access Control:** Salesman, Factory Admin, Production Supervisor, Auditor, and Business Owner.
- [x] **Masters:** Items (Raw material, Packaging, Finished goods), Customers, Suppliers, and BOM Recipes.
- [x] **Mobile-Friendly Field Order Taking:** Simple, quick order placement (<60 seconds) with customer selection and live product catalog.
- [x] **Admin Verification & Stock Sufficiency:** Real-time check verifying whether finished goods cover incoming orders before approval.
- [x] **GST Tax Invoice Generator & PDF Preview:** Formatted Tax Invoice with GSTIN, HSN, Taxable Value, CGST/SGST/IGST breakdown, and printable PDF styling.
- [x] **Automatic Stock Ledger Updates:** Production runs decrement raw materials and increment finished goods atomically; dispatches decrement finished goods.
- [x] **Planned vs Actual Consumption & Yield:** Automatic calculation with deviation alerts exceeding $\pm 3\%$ tolerance.
- [x] **Stock Summary & Movement Ledger:** Full chronological history with source document traceability.
- [x] **Auditor-Ready Exports:** Sales Register, Purchase Register, Stock Summary, and Ageing exportable to CSV/Excel.

### Should-Haves (100% Implemented)
- [x] **Purchases & Supplier Records:** Raw material procurement logging with unit rates and supplier records.
- [x] **Customer Payments & Ageing:** Payment collection recording against invoices; customer outstanding with ageing breakdown (0-30, 31-60, 61-90, >90 days).
- [x] **Cost per Packet with Overheads:** Clear allocation of labour, fuel, and overhead expenses with gross profit margin analysis.
- [x] **GST Summary Report:** Statutory breakdown mapping directly to GSTR-1 (Table 4 B2B) and GSTR-3B (Table 3.1).
- [x] **Variance Alerts Beyond Tolerance:** Visual red badge indicators for production supervisor and owner dashboards.
- [x] **Owner Executive Dashboard:** Real-time KPI cards for monthly sales, stock levels, variance alerts, cost per packet, and uncollected dues.

### Stretch Goals (Implemented Extras)
- [x] **Tamil Language Interface (தமிழ்):** Instant UI toggle for production floor staff translating production logs, scrap terms, and raw material inputs into Tamil.
- [x] **Offline Order Capture & Sync:** Salesmen can record orders while offline; orders are stored in `localStorage` and synced automatically or manually when network returns.
- [x] **Batch & Expiry Tracking:** Every production run generates a batch number (e.g. `BATCH-202611-001`) and computes shelf-life expiry (90 days).
- [x] **Audit Trail & Credit Notes:** Posted invoices cannot be deleted; cancellation requires a formal Credit Note (`CN/2024-25/0001`) and logs the audit trail.
- [x] **Tally-Compatible XML Export:** Export sales transactions directly as Tally `<ENVELOPE>` XML vouchers for seamless external accounting integration.
- [x] **1-Click Interactive Benchmark Runner:** In-app demo mode button executing the Section 5 benchmark and rendering a live verification modal.

---

## 5. Test Logins for Each Role

The application includes a convenient quick-role switcher in the top navigation bar, as well as test credentials for login:

| Role | Username | Password | Purpose & Device |
|---|---|---|---|
| **Salesman A** | `salesman_a` | `password123` | Mobile Field Orders (Tamil Nadu Route - Retailer A) |
| **Salesman B** | `salesman_b` | `password123` | Mobile Field Orders (Karnataka Route - Distributor B) |
| **Factory Admin** | `admin` | `password123` | Desktop: Order Approval, GST Invoices, Dispatch, Payments |
| **Production Supervisor** | `production` | `password123` | Tablet / Floor: BOM Execution, Scrap, Variances (Tamil/English) |
| **Auditor / Accountant** | `auditor` | `password123` | Desktop: Read-only GSTR-1, GSTR-3B, Stock Ledger, Ageing, Exports |
| **Managing Director / Owner** | `owner` | `password123` | Any Device: Operational Overview, Unit Economics, Margins |

---

## 6. Assumptions & Known Gaps

### Documented Assumptions
1. **GST Rates:** Pre-tax selling price is ₹50 per packet of Murukku 200g with a 5% GST rate (2.5% CGST + 2.5% SGST for Tamil Nadu intra-state; 5% IGST for inter-state supply to Karnataka).
2. **Pouch Scrap Consumption:** When 6 pouches are damaged during packing, total pouches deducted from inventory = $188\text{ (good)} + 6\text{ (damaged)} = 194\text{ pouches}$.
3. **Carton Utilization:** 9 cartons used for 188 packets (180 packets in 9 cartons holding 20 pkts each, plus loose packets).
4. **Overhead Allocation:** Direct labour (₹1,200) and power/gas (₹600) for the run are fully absorbed into the 188 good packets produced in the batch, resulting in ₹9.57 overhead cost per packet.

### Known Gaps
- E-way bill portal integration uses standard mockup JSON payload rather than connecting to live government NIC sandbox credentials.
- Real GPS coordinate capture is mocked in the salesman mobile client for privacy and local testing.
