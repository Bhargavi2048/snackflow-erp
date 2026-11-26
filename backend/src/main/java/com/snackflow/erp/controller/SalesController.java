package com.snackflow.erp.controller;

import com.snackflow.erp.model.Invoice;
import com.snackflow.erp.model.Order;
import com.snackflow.erp.model.Payment;
import com.snackflow.erp.service.SalesService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/sales")
public class SalesController {

    private final SalesService salesService;

    public SalesController(SalesService salesService) {
        this.salesService = salesService;
    }

    @GetMapping("/orders")
    public List<Order> getOrders() {
        return salesService.getAllOrders();
    }

    @PostMapping("/orders")
    public ResponseEntity<?> createOrder(@RequestBody Map<String, Object> body) {
        Long customerId = Long.valueOf(body.get("customerId").toString());
        String notes = body.containsKey("notes") ? (String) body.get("notes") : "";
        boolean isOffline = body.containsKey("offlineSynced") && Boolean.parseBoolean(body.get("offlineSynced").toString());

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> items = (List<Map<String, Object>>) body.get("items");

        Order order = salesService.createOrder(customerId, null, items, notes, isOffline);
        Map<String, Object> coverage = salesService.checkStockCoverage(order.getId());

        return ResponseEntity.ok(Map.of("order", order, "coverage", coverage));
    }

    @GetMapping("/orders/{id}/coverage")
    public Map<String, Object> getCoverage(@PathVariable Long id) {
        return salesService.checkStockCoverage(id);
    }

    @PutMapping("/orders/{id}/status")
    public Order updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        String statusStr = body.get("status");
        String notes = body.get("notes");
        return salesService.updateOrderStatus(id, Order.OrderStatus.valueOf(statusStr), notes);
    }

    @GetMapping("/invoices")
    public List<Invoice> getInvoices() {
        return salesService.getAllInvoices();
    }

    @PostMapping("/invoices/generate")
    public ResponseEntity<?> generateInvoice(@RequestBody Map<String, Object> body) {
        Long orderId = Long.valueOf(body.get("orderId").toString());
        Invoice invoice = salesService.generateGSTInvoice(orderId, null);
        return ResponseEntity.ok(invoice);
    }

    @PostMapping("/invoices/{id}/dispatch")
    public ResponseEntity<?> recordDispatch(@PathVariable Long id) {
        Invoice invoice = salesService.recordDispatch(id);
        return ResponseEntity.ok(invoice);
    }

    @GetMapping("/payments")
    public List<Payment> getPayments() {
        return salesService.getAllPayments();
    }

    @PostMapping("/payments")
    public ResponseEntity<?> recordPayment(@RequestBody Map<String, Object> body) {
        Long customerId = Long.valueOf(body.get("customerId").toString());
        Long invoiceId = body.containsKey("invoiceId") && body.get("invoiceId") != null
                ? Long.valueOf(body.get("invoiceId").toString())
                : null;
        BigDecimal amount = new BigDecimal(body.get("amount").toString());
        String mode = body.containsKey("paymentMode") ? (String) body.get("paymentMode") : "bank_transfer";
        String ref = body.containsKey("referenceNumber") ? (String) body.get("referenceNumber") : "";
        String notes = body.containsKey("notes") ? (String) body.get("notes") : "";

        Payment payment = salesService.recordPayment(customerId, invoiceId, amount, mode, ref, notes);
        BigDecimal outstanding = salesService.getCustomerOutstanding(customerId);

        return ResponseEntity.ok(Map.of("payment", payment, "customerOutstanding", outstanding));
    }
}
