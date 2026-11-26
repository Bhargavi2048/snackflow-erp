package com.snackflow.erp.service;

import com.snackflow.erp.model.*;
import com.snackflow.erp.repository.*;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class ReportService {

    private final InvoiceRepository invoiceRepository;
    private final PurchaseRepository purchaseRepository;
    private final StockLedgerRepository stockLedgerRepository;
    private final ItemRepository itemRepository;
    private final PartyRepository partyRepository;
    private final PaymentRepository paymentRepository;

    public ReportService(InvoiceRepository invoiceRepository,
                         PurchaseRepository purchaseRepository,
                         StockLedgerRepository stockLedgerRepository,
                         ItemRepository itemRepository,
                         PartyRepository partyRepository,
                         PaymentRepository paymentRepository) {
        this.invoiceRepository = invoiceRepository;
        this.purchaseRepository = purchaseRepository;
        this.stockLedgerRepository = stockLedgerRepository;
        this.itemRepository = itemRepository;
        this.partyRepository = partyRepository;
        this.paymentRepository = paymentRepository;
    }

    public Map<String, Object> getSalesRegister(LocalDate start, LocalDate end) {
        List<Invoice> invoices = invoiceRepository.findAllByOrderByIdDesc();
        List<Map<String, Object>> invoiceList = new ArrayList<>();

        BigDecimal totalTaxable = BigDecimal.ZERO;
        BigDecimal totalCgst = BigDecimal.ZERO;
        BigDecimal totalSgst = BigDecimal.ZERO;
        BigDecimal totalIgst = BigDecimal.ZERO;
        BigDecimal grandTotal = BigDecimal.ZERO;

        for (Invoice inv : invoices) {
            if (inv.getStatus() == Invoice.InvoiceStatus.POSTED) {
                totalTaxable = totalTaxable.add(inv.getTaxableAmount());
                totalCgst = totalCgst.add(inv.getCgstAmount());
                totalSgst = totalSgst.add(inv.getSgstAmount());
                totalIgst = totalIgst.add(inv.getIgstAmount());
                grandTotal = grandTotal.add(inv.getTotalAmount());

                Map<String, Object> map = new HashMap<>();
                map.put("id", inv.getId());
                map.put("invoiceNumber", inv.getInvoiceNumber());
                map.put("invoiceDate", inv.getInvoiceDate());
                map.put("customerName", inv.getCustomer().getName());
                map.put("customerGstin", inv.getCustomer().getGstin());
                map.put("customerState", inv.getCustomer().getState());
                map.put("taxableAmount", inv.getTaxableAmount());
                map.put("cgstAmount", inv.getCgstAmount());
                map.put("sgstAmount", inv.getSgstAmount());
                map.put("igstAmount", inv.getIgstAmount());
                map.put("totalAmount", inv.getTotalAmount());
                invoiceList.add(map);
            }
        }

        Map<String, Object> response = new HashMap<>();
        response.put("invoices", invoiceList);
        response.put("totalTaxable", totalTaxable);
        response.put("totalCgst", totalCgst);
        response.put("totalSgst", totalSgst);
        response.put("totalIgst", totalIgst);
        response.put("grandTotal", grandTotal);
        return response;
    }

    public Map<String, Object> getGstSummary(LocalDate start, LocalDate end) {
        Map<String, Object> sales = getSalesRegister(start, end);
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> invoices = (List<Map<String, Object>>) sales.get("invoices");

        List<Map<String, Object>> gstr1Table4 = new ArrayList<>();
        for (Map<String, Object> inv : invoices) {
            Map<String, Object> row = new HashMap<>();
            row.put("gstin", inv.get("customerGstin"));
            row.put("customerName", inv.get("customerName"));
            row.put("invoiceNumber", inv.get("invoiceNumber"));
            row.put("invoiceDate", inv.get("invoiceDate"));
            row.put("invoiceValue", inv.get("totalAmount"));
            row.put("taxableValue", inv.get("taxableAmount"));
            row.put("cgst", inv.get("cgstAmount"));
            row.put("sgst", inv.get("sgstAmount"));
            row.put("igst", inv.get("igstAmount"));
            gstr1Table4.add(row);
        }

        Map<String, Object> gstr3b = new HashMap<>();
        gstr3b.put("natureOfSupplies", "3.1(a) Outward taxable supplies");
        gstr3b.put("totalTaxableValue", sales.get("totalTaxable"));
        gstr3b.put("integratedTax", sales.get("totalIgst"));
        gstr3b.put("centralTax", sales.get("totalCgst"));
        gstr3b.put("stateTax", sales.get("totalSgst"));

        BigDecimal totalTax = ((BigDecimal) sales.get("totalCgst"))
                .add((BigDecimal) sales.get("totalSgst"))
                .add((BigDecimal) sales.get("totalIgst"));
        gstr3b.put("totalTax", totalTax);

        Map<String, Object> result = new HashMap<>();
        result.put("gstr1Table4", gstr1Table4);
        result.put("gstr3b", gstr3b);
        return result;
    }

    public List<Map<String, Object>> getReceivablesAgeing() {
        List<Party> customers = partyRepository.findByTypeOrderByNameAsc(Party.PartyType.CUSTOMER);
        LocalDate today = LocalDate.now();
        List<Map<String, Object>> report = new ArrayList<>();

        for (Party customer : customers) {
            BigDecimal totalInvoiced = invoiceRepository.sumTotalInvoicedByCustomer(customer.getId());
            BigDecimal totalPaid = paymentRepository.sumTotalPaidByCustomer(customer.getId());
            BigDecimal outstanding = totalInvoiced.subtract(totalPaid);

            BigDecimal d0_30 = BigDecimal.ZERO;
            BigDecimal d31_60 = BigDecimal.ZERO;
            BigDecimal d61_90 = BigDecimal.ZERO;
            BigDecimal d90Plus = BigDecimal.ZERO;

            if (outstanding.compareTo(BigDecimal.ZERO) > 0) {
                List<Invoice> custInvoices = invoiceRepository.findByCustomerIdOrderByIdDesc(customer.getId());
                BigDecimal rem = outstanding;

                for (Invoice inv : custInvoices) {
                    if (rem.compareTo(BigDecimal.ZERO) <= 0) break;
                    long days = ChronoUnit.DAYS.between(inv.getInvoiceDate(), today);
                    BigDecimal alloc = rem.min(inv.getTotalAmount());

                    if (days <= 30) d0_30 = d0_30.add(alloc);
                    else if (days <= 60) d31_60 = d31_60.add(alloc);
                    else if (days <= 90) d61_90 = d61_90.add(alloc);
                    else d90Plus = d90Plus.add(alloc);

                    rem = rem.subtract(alloc);
                }

                if (rem.compareTo(BigDecimal.ZERO) > 0) {
                    d0_30 = d0_30.add(rem);
                }
            }

            Map<String, Object> map = new HashMap<>();
            map.put("customerId", customer.getId());
            map.put("customerName", customer.getName());
            map.put("state", customer.getState());
            map.put("gstin", customer.getGstin());
            map.put("totalInvoiced", totalInvoiced);
            map.put("totalPaid", totalPaid);
            map.put("outstanding", outstanding);
            map.put("days0To30", d0_30);
            map.put("days31To60", d31_60);
            map.put("days61To90", d61_90);
            map.put("days90Plus", d90Plus);
            report.add(map);
        }
        return report;
    }

    public String generateTallyXml() {
        List<Invoice> invoices = invoiceRepository.findAllByOrderByIdDesc();
        StringBuilder xml = new StringBuilder();
        xml.append("<?xml version=\"1.0\" encoding=\"UTF-8\"?>\n")
           .append("<ENVELOPE>\n  <HEADER>\n    <TALLYREQUEST>Import Data</TALLYREQUEST>\n  </HEADER>\n  <BODY>\n    <IMPORTDATA>\n      <REQUESTDESC>\n        <REPORTNAME>Vouchers</REPORTNAME>\n      </REQUESTDESC>\n      <REQUESTDATA>\n");

        for (Invoice inv : invoices) {
            if (inv.getStatus() == Invoice.InvoiceStatus.POSTED) {
                String dateStr = inv.getInvoiceDate().toString().replace("-", "");
                xml.append("        <TALLYMESSAGE xmlns:UDF=\"TallyUDF\">\n")
                   .append("          <VOUCHER VCHTYPE=\"Sales\" ACTION=\"Create\">\n")
                   .append("            <DATE>").append(dateStr).append("</DATE>\n")
                   .append("            <VOUCHERNUMBER>").append(inv.getInvoiceNumber()).append("</VOUCHERNUMBER>\n")
                   .append("            <PARTYLEDGERNAME>").append(inv.getCustomer().getName()).append("</PARTYLEDGERNAME>\n")
                   .append("            <ALLLEDGERENTRIES.LIST>\n")
                   .append("              <LEDGERNAME>").append(inv.getCustomer().getName()).append("</LEDGERNAME>\n")
                   .append("              <ISDEEMEDPOSITIVE>Yes</ISDEEMEDPOSITIVE>\n")
                   .append("              <AMOUNT>-").append(inv.getTotalAmount()).append("</AMOUNT>\n")
                   .append("            </ALLLEDGERENTRIES.LIST>\n")
                   .append("            <ALLLEDGERENTRIES.LIST>\n")
                   .append("              <LEDGERNAME>Sales - Snack Products</LEDGERNAME>\n")
                   .append("              <ISDEEMEDPOSITIVE>No</ISDEEMEDPOSITIVE>\n")
                   .append("              <AMOUNT>").append(inv.getTaxableAmount()).append("</AMOUNT>\n")
                   .append("            </ALLLEDGERENTRIES.LIST>\n")
                   .append("          </VOUCHER>\n")
                   .append("        </TALLYMESSAGE>\n");
            }
        }
        xml.append("      </REQUESTDATA>\n    </IMPORTDATA>\n  </BODY>\n</ENVELOPE>");
        return xml.toString();
    }
}
