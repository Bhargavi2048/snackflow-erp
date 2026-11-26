# SnackFlow ERP: Enterprise Food Manufacturing Order-to-Audit System
**Centre for Digital Infrastructure, NIT Tiruchirappalli**  
**Winter Internship Problem Statement Solution**

---

## 1. Executive Summary & Architecture Overview

**SnackFlow ERP** is an enterprise-grade food manufacturing ERP system purpose-built for packaged South Indian snack manufacturers (Murukku, Mixture, Chips, Sweets). It links the **Sales Loop** with the **Production Loop** at the **Finished Goods Inventory**, using an **immutable ledger-based inventory engine**, exact `BigDecimal` financial mathematics, and one-click statutory compliance reports.

```
SALES LOOP:       Salesman Mobile Order ──> Admin Stock Check ──> GST Tax Invoice ──> Dispatch ──(FG stock drops)──┐
                                                                                                                   ▼
                                                                                                         [ FINISHED GOODS STOCK ]
                                                                                                                   ▲
PRODUCTION LOOP:  Procurement ──> Raw Stock ──(issued per BOM)──> Production Run ──(FG stock rises)───────────────┘
                                                                │
                                                                ▼
                  Auditor Reports: GSTR-1, GSTR-3B, Stock Movement Ledger, Receivables Ageing, Tally XML
```

---

## 2. Technology Stack

- **Backend:** Java 17 + Spring Boot 3.2.5, Spring Data JPA, Hibernate ORM, Spring Security 6, JWT (io.jsonwebtoken 0.12.5), and `BigDecimal` for zero-rounding-drift money/tax math.
- **Database:** PostgreSQL (with embedded H2 in PostgreSQL compatibility mode for instant zero-setup local execution).
- **Frontend:** React 18, Tailwind CSS, FontAwesome 6, and Chart.js for analytics.
- **Deployment:** Render-ready (`render.yaml`, `backend/Dockerfile`) and Vercel-ready (`vercel.json`).

---

## 3. Quick Start & Setup

### Option A: Run the Live Application (Instant)
```bash
cd snackflow-erp

# Install dependencies (if not already installed)
npm install

# Start the web application server
npm start
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser.

### Option B: Run the Spring Boot 3 Backend
```bash
cd snackflow-erp/backend

# Run the complete automated test suite (including Section 5 Benchmark)
mvn clean test

# Run the Spring Boot application
mvn spring-boot:run
```
The Spring Boot backend listens on **http://localhost:8080**.

---

## 4. Section 5 Benchmark Verification Table

SnackFlow ERP reproduces the NIT Trichy mandatory benchmark scenario with **100% precision**:

| # | Check / Metric | Benchmark Expected | SnackFlow ERP Actual | Result | Derivation / Notes |
|---|---|---|---|---|---|
| 1 | **Flour Closing Balance** | 120 kg | **120 kg** | **PASS** | Opening 100 kg + Purchase 60 kg − Production Issue 40 kg = 120 kg |
| 2 | **Oil Closing Balance** | 19.5 L | **19.5 L** | **PASS** | Opening 30 L − Production Issue 10.5 L = 19.5 L |
| 3 | **Pouches Closing Balance** | 306 pcs | **306 pcs** | **PASS** | Opening 500 pcs − 194 consumed (188 good + 6 scrap) = 306 pcs |
| 4 | **Finished Goods after Run** | 238 packets | **238 packets** | **PASS** | Opening 50 pkts + Produced 188 pkts = 238 packets |
| 5 | **Finished Goods after Retailer A Dispatch** | 88 packets | **88 packets** | **PASS** | 238 pkts in stock − 150 pkts dispatched = 88 packets |
| 6 | **Yield Variance** | −6%, flagged | **−6.0% (FLAGGED)** | **PASS** | $(188 - 200) / 200 = -6.0\%$; exceeds $\pm 3\%$ tolerance $\rightarrow$ flagged |
| 7 | **Oil Consumption Variance** | +5%, flagged | **+5.0% (FLAGGED)** | **PASS** | $(10.5 - 10.0) / 10.0 = +5.0\%$; exceeds $\pm 3\%$ tolerance $\rightarrow$ flagged |
| 8 | **Retailer A Tax Invoice** | ₹7,500 + ₹187.50 CGST + ₹187.50 SGST = ₹7,875 | **₹7,500.00 + ₹187.50 CGST + ₹187.50 SGST = ₹7,875.00** | **PASS** | Intra-state supply (Tamil Nadu to Tamil Nadu): CGST 2.5% + SGST 2.5% |
| 9 | **Retailer A Outstanding** | ₹3,875 | **₹3,875.00** | **PASS** | ₹7,875.00 invoice − ₹4,000.00 payment received = ₹3,875.00 |
| 10 | **Distributor B Order Check** | Shortage of 32 packets flagged; IGST applies | **Shortage of 32 packets flagged; IGST 5% applied** | **PASS** | 120 pkts ordered vs 88 available $\rightarrow$ shortage = 32 pkts. Inter-state $\rightarrow$ IGST 5% |
| 11 | **Cost per Packet with Overheads** | Stated figure with method & overhead rule | **₹31.14 / packet (37.72% gross margin)** | **PASS** | Weighted Avg Materials (₹4,055) + Overheads (Labour ₹1,200 + Power ₹600 = ₹1,800) = ₹5,855 / 188 pkts |

---

## 5. 14 Application Modules

1. **Dashboard:** 12 live KPI cards + 5 interactive Chart.js analytics charts (Sales, Production Trends, RM Consumption Breakdown, Product-wise Breakdown, Stock Movement).
2. **Customer Management:** Customer directory, GSTIN validator, state codes, credit limits, sales history.
3. **Product Management:** Finished goods catalog, HSN 1905, unit pricing, pack sizes, margin calculation.
4. **Sales Orders:** Mobile field order entry (<60s) with live stock sufficiency checks (green "In Stock" / red "Shortage: X pkts"), approval, and partial dispatch.
5. **GST Invoices:** Sequential FY invoice generator (`INV/2024-25/0001`), Place of Supply tax logic, printable PDF preview, and Credit Note cancellation (`CN/2024-25/0001`).
6. **Production Management (Highest Priority):** Batch creation, standard vs actual BOM calculation, damaged scrap tracking, yield & consumption variance pills with red flags (>3%), overhead absorption, and unit packet costing.
7. **Bill of Materials (BOM):** Master BOM editor with multi-pack size recipe reuse & unit conversions (kg, g, L, ml, pcs, pkts, cartons).
8. **Inventory Management:** Segmented views: Raw Materials, Packaging Materials, Finished Goods, Stock Movement Ledger, and Low-Stock alerts.
9. **Purchases & Suppliers:** Supplier directory, purchase logging, instant ledger receipt, and weighted average cost updates.
10. **Payments & Collections:** Customer payment entry against invoices, partial payments, customer balance, and ageing breakdown (0-30, 31-60, 61-90, >90 days).
11. **Product Costing:** Absorption costing breakdown: Raw Materials (Weighted Average) + Direct Labour + Electricity + Gas = Unit cost & gross margin %.
12. **Reports & Audit:** Filterable GSTR-1 (Table 4 B2B), GSTR-3B (Table 3.1), Sales Register, Purchase Register, Stock Ledger, Receivables Ageing, CSV exports, and Tally XML.
13. **Audit Trail:** Timestamped chronological audit log tracking critical events, cancellations, and user actions.
14. **User Management:** 5 distinct user roles with permission matrices.

---

## 6. Test Logins for Each Role

The application includes a quick-role switcher in the top navigation bar and test credentials:

| Role | Username | Password | Purpose & Device |
|---|---|---|---|
| **Managing Director / Owner** | `owner` | `password123` | Executive Overview, Analytics, Unit Economics, Margins |
| **Factory Admin** | `admin` | `password123` | Desktop: Order Approval, GST Invoices, Dispatch, Payments |
| **Field Salesman A** | `salesman_a` | `password123` | Mobile: Field Order Capture (Tamil Nadu Route - Retailer A) |
| **Field Salesman B** | `salesman_b` | `password123` | Mobile: Field Order Capture (Karnataka Route - Distributor B) |
| **Production Supervisor** | `production` | `password123` | Tablet / Floor: BOM Execution, Scrap, Variances (Tamil/English) |
| **Auditor / Chartered Accountant** | `auditor` | `password123` | Desktop: Read-only GSTR-1, GSTR-3B, Stock Ledger, Ageing, Exports |

---

## 7. Stretch Features Included

- **Tamil Language Interface Toggle (தமிழ்):** Instant UI toggle for production floor staff translating production logs, scrap terms, and raw material inputs into Tamil.
- **Offline Order Capture & Sync:** Salesmen on weak network can capture orders offline; orders are saved in `localStorage` and synced automatically when online.
- **Batch & Expiry Tracking:** Every production run generates a batch number (e.g. `BATCH-202611-001`) and computes 90-day shelf-life expiry.
- **Audit Trail & Credit Notes:** Posted invoices are never deleted; cancellation creates a formal Credit Note (`CN/2024-25/0001`) and logs the audit trail.
- **Tally-Compatible XML Export:** Export sales transactions directly as Tally `<ENVELOPE>` XML vouchers.
- **1-Click Interactive Benchmark Runner:** In-app demo mode button executing the Section 5 benchmark and rendering a live verification modal.
