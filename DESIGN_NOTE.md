# Design Note: Order-to-Audit System for Small Food Manufacturer
**Centre for Digital Infrastructure, NIT Tiruchirappalli**  
**Author:** Full Stack Engineering Team  
**System Name:** SnackFlow ERP  

---

## 1. System Overview & Architecture

SnackFlow ERP is purpose-built to solve the dual-loop synchronization challenge for small-scale packaged food manufacturers:
1. **The Sales Loop:** Field Salesman order capture $\rightarrow$ Admin stock & price verification $\rightarrow$ GST tax invoicing $\rightarrow$ Dispatch (decrementing finished goods) $\rightarrow$ Receivables collection & ageing.
2. **The Production Loop:** Raw material procurement $\rightarrow$ Floor issue against Bill of Materials (BOM) $\rightarrow$ Daily production run logging $\rightarrow$ Scrap & damage tracking $\rightarrow$ Finished goods addition $\rightarrow$ Yield & consumption variance analysis $\rightarrow$ Cost per packet calculation with overhead allocation.

Both loops converge at **Finished Goods Inventory**, and both feed the **Auditor & Accounting Registers** (GSTR-1, GSTR-3B, Stock Ledger, Receivables Ageing).

```mermaid
flowchart TD
    subgraph ProductionLoop["Production Loop"]
        Purchase["RM & Packaging Purchase"] --> RawStock[("Raw Stock")]
        RawStock --> BOMIssue["Issue to Floor per BOM Recipe"]
        BOMIssue --> ProductionRun["Production Run Execution"]
        ProductionRun --> Actuals["Actual Good Output + Scrap"]
        Actuals --> Costing["Cost per Packet + Overheads"]
        Actuals --> FGStockIn["Finished Goods Stock In (+)"]
    end

    subgraph InventoryCore["Ledger-Based Inventory Engine"]
        StockLedger[("Immutable Stock Ledger\nOpening + Receipts - Issues = Closing")]
        FGStockIn --> StockLedger
        RawStock --> StockLedger
    end

    subgraph SalesLoop["Sales Loop"]
        SalesmanOrder["Salesman Mobile Order (<60s)"] --> AdminCheck["Admin Desk: Stock Sufficiency Check"]
        AdminCheck --> GSTInvoice["GST Tax Invoice (FY Seq, CGST/SGST/IGST)"]
        GSTInvoice --> Dispatch["Dispatch Goods (-)"]
        Dispatch --> StockLedger
        Dispatch --> Payments["Payments & Receivables Collections"]
    end

    subgraph AuditReports["Auditor & Compliance Hub"]
        StockLedger --> AuditorReports["GSTR-1 / GSTR-3B Summary\nStock Summary & Movement Ledger\nReceivables Ageing\nTally-Compatible XML"]
        GSTInvoice --> AuditorReports
        Payments --> AuditorReports
    end
```

---

## 2. Relational Data Model (ER Diagram)

The data model strictly derives stock levels from atomic entries in `stock_ledger`. No table ever allows an arbitrary balance overwrite.

```mermaid
erDiagram
    USERS ||--o{ ORDERS : "places (salesman)"
    USERS ||--o{ INVOICES : "issues (admin)"
    USERS ||--o{ PRODUCTION_RUNS : "supervises"
    PARTIES ||--o{ ORDERS : "places (customer)"
    PARTIES ||--o{ INVOICES : "billed to"
    PARTIES ||--o{ PURCHASES : "supplies"
    PARTIES ||--o{ PAYMENTS : "pays"
    ITEMS ||--o{ BOM_ITEMS : "component"
    ITEMS ||--o{ BOM_RECIPES : "finished good"
    ITEMS ||--o{ STOCK_LEDGER : "tracks movement"
    BOM_RECIPES ||--o{ BOM_ITEMS : "contains"
    BOM_RECIPES ||--o{ PRODUCTION_RUNS : "executes"
    ORDERS ||--o{ ORDER_ITEMS : "contains"
    ORDERS ||--o| INVOICES : "converts to"
    INVOICES ||--o{ INVOICE_ITEMS : "contains"
    INVOICES ||--o{ PAYMENTS : "cleared by"
    PRODUCTION_RUNS ||--o{ PRODUCTION_RUN_MATERIALS : "consumes"
```

---

## 3. Stock Computation & BOM Consumption Logic

### A. Immutable Stock Ledger Mathematics
Every stock balance satisfies:
$$\text{Closing Balance} = \text{Opening Balance} + \sum \text{Receipts} - \sum \text{Issues} \pm \sum \text{Adjustments}$$

Each entry in `stock_ledger` records:
- `transaction_date`, `item_id`, `movement_type` (`purchase`, `production_issue`, `production_receipt`, `sales_dispatch`, `adjustment`)
- `reference_id` linking back to the source purchase order, production run number, or tax invoice
- `quantity_change` ($+$ for inward receipts, $-$ for outward dispatches/issues)
- `running_balance` reconciled against $\sum \text{quantity\_change}$

### B. Bill of Materials (BOM) & Variance Mathematics
For a product batch size $B$ with recipe standard quantity $S_i$ and expected yield $Y$:
1. **Planned Input Quantity**:
   $$\text{Planned}_i = S_i \times B$$
2. **Consumption Variance %**:
   $$\text{Var}_{\text{consumption}} = \left(\frac{\text{Actual}_i - \text{Planned}_i}{\text{Planned}_i}\right) \times 100$$
   *Alert Flag:* Triggered whenever $|\text{Var}_{\text{consumption}}| > 3.0\%$. In the benchmark, cooking oil issue is $10.5\text{ L}$ vs $10.0\text{ L}$ planned ($+5.0\% \rightarrow \text{FLAGGED}$).
3. **Yield Variance %**:
   $$\text{Var}_{\text{yield}} = \left(\frac{\text{Actual Good Packets} - Y}{Y}\right) \times 100$$
   *Alert Flag:* Triggered whenever $|\text{Var}_{\text{yield}}| > 3.0\%$. In the benchmark, $188\text{ pkts}$ vs $200\text{ pkts}$ expected ($-6.0\% \rightarrow \text{FLAGGED}$).
4. **Scrap & Packaging Loss**:
   $$\text{Total Pouches Consumed} = \text{Good Output (188)} + \text{Damaged Scrap (6)} = 194\text{ pouches}$$

---

## 4. Costing & Valuation Methodology

SnackFlow ERP employs the **Weighted Average Cost Method** for raw material consumption, combined with **Absorption Costing** for production overheads:

### A. Direct Material Cost
- Weighted average rate is computed from all historic inflows in the stock ledger:
  $$\text{Unit Rate}_i = \frac{\sum (\text{Qty Inflow} \times \text{Purchase Rate})}{\sum \text{Qty Inflow}}$$
- For Flour: $\frac{(100\text{ kg} \times ₹42) + (60\text{ kg} \times ₹45)}{160\text{ kg}} = \frac{₹6,900}{160} = ₹43.125/\text{kg}$.
- Production batch material cost:
  - Flour: $40\text{ kg} \times ₹43.125 = ₹1,725.00$
  - Cooking Oil: $10.5\text{ L} \times ₹140.00 = ₹1,470.00$
  - Salt & Spices: $1.2\text{ kg} \times ₹200.00 = ₹240.00$
  - Pouches: $194\text{ pcs} \times ₹2.50 = ₹485.00$
  - Cartons: $9\text{ pcs} \times ₹15.00 = ₹135.00$
  - **Total Direct Materials Cost:** $₹4,055.00$

### B. Production Overheads Allocation
Overheads directly attributed to the production run:
- Direct Labour: $₹1,200.00$
- Power, Fuel & Gas: $₹600.00$
- **Total Production Run Cost:** $₹4,055.00 + ₹1,800.00 = ₹5,855.00$

### C. Cost per Packet and Gross Margin
$$\text{Cost per Packet} = \frac{₹5,855.00}{188\text{ good packets}} = \mathbf{₹31.14\text{ / packet}}$$
$$\text{Gross Margin} = \frac{₹50.00 - ₹31.14}{₹50.00} \times 100 = \mathbf{37.72\%}\quad (₹18.86\text{ / packet})$$

---

## 5. GST Tax Engine & Audit Compliance

1. **Place of Supply Logic**:
   - Factory State: Tamil Nadu (Code 33).
   - If Customer State == Tamil Nadu: **Intra-State** $\rightarrow$ CGST ($2.5\%$) + SGST ($2.5\%$).
   - If Customer State $\neq$ Tamil Nadu: **Inter-State** $\rightarrow$ IGST ($5.0\%$).
2. **Audit Trail**:
   - Invoices cannot be arbitrarily deleted. Posted invoices must be cancelled using a formal Credit Note reference (`CN/2024-25/0001`), reverting stock movements via adjustments in `stock_ledger` and logging the actor and timestamp in `audit_logs`.
3. **Statutory Alignment**:
   - Output directly feeds GSTR-1 Table 4 (B2B outward supplies) and GSTR-3B Table 3.1.
