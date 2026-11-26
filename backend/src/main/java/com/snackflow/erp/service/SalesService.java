package com.snackflow.erp.service;

import com.snackflow.erp.model.*;
import com.snackflow.erp.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

@Service
public class SalesService {

    public static final String FACTORY_STATE = "Tamil Nadu";
    public static final String FACTORY_GSTIN = "33AAAAA0000A1Z5";

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final InvoiceRepository invoiceRepository;
    private final InvoiceItemRepository invoiceItemRepository;
    private final PaymentRepository paymentRepository;
    private final PartyRepository partyRepository;
    private final ItemRepository itemRepository;
    private final StockLedgerRepository stockLedgerRepository;
    private final AuditLogRepository auditLogRepository;
    private final InventoryService inventoryService;

    public SalesService(OrderRepository orderRepository,
                        OrderItemRepository orderItemRepository,
                        InvoiceRepository invoiceRepository,
                        InvoiceItemRepository invoiceItemRepository,
                        PaymentRepository paymentRepository,
                        PartyRepository partyRepository,
                        ItemRepository itemRepository,
                        StockLedgerRepository stockLedgerRepository,
                        AuditLogRepository auditLogRepository,
                        InventoryService inventoryService) {
        this.orderRepository = orderRepository;
        this.orderItemRepository = orderItemRepository;
        this.invoiceRepository = invoiceRepository;
        this.invoiceItemRepository = invoiceItemRepository;
        this.paymentRepository = paymentRepository;
        this.partyRepository = partyRepository;
        this.itemRepository = itemRepository;
        this.stockLedgerRepository = stockLedgerRepository;
        this.auditLogRepository = auditLogRepository;
        this.inventoryService = inventoryService;
    }

    public List<Order> getAllOrders() {
        return orderRepository.findAllByOrderByIdDesc();
    }

    public List<Invoice> getAllInvoices() {
        return invoiceRepository.findAllByOrderByIdDesc();
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAllByOrderByIdDesc();
    }

    public Map<String, Object> checkStockCoverage(Long orderId) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));

        boolean isFullyCovered = true;
        List<Map<String, Object>> itemsCoverage = new ArrayList<>();

        for (OrderItem oi : order.getItems()) {
            BigDecimal available = inventoryService.getCurrentStockBalance(oi.getItem().getId());
            BigDecimal requested = BigDecimal.valueOf(oi.getQuantity());
            BigDecimal shortage = requested.compareTo(available) > 0 ? requested.subtract(available) : BigDecimal.ZERO;

            if (shortage.compareTo(BigDecimal.ZERO) > 0) {
                isFullyCovered = false;
            }

            Map<String, Object> map = new HashMap<>();
            map.put("itemId", oi.getItem().getId());
            map.put("itemName", oi.getItem().getName());
            map.put("orderedQty", oi.getQuantity());
            map.put("availableStock", available);
            map.put("shortage", shortage);
            map.put("isSufficient", shortage.compareTo(BigDecimal.ZERO) == 0);
            itemsCoverage.add(map);
        }

        Map<String, Object> response = new HashMap<>();
        response.put("orderId", orderId);
        response.put("isFullyCovered", isFullyCovered);
        response.put("items", itemsCoverage);
        return response;
    }

    @Transactional
    public Order createOrder(Long customerId, User salesman, List<Map<String, Object>> itemInputs, String notes, boolean isOffline) {
        Party customer = partyRepository.findById(customerId)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found: " + customerId));

        long count = orderRepository.count();
        LocalDate now = LocalDate.now();
        String orderNumber = String.format("ORD/%d/%04d", now.getYear(), count + 1);

        Order order = new Order();
        order.setOrderNumber(orderNumber);
        order.setCustomer(customer);
        order.setSalesman(salesman);
        order.setOrderDate(now);
        order.setStatus(Order.OrderStatus.SUBMITTED);
        order.setNotes(notes);
        order.setOfflineSynced(isOffline);

        BigDecimal total = BigDecimal.ZERO;
        List<OrderItem> items = new ArrayList<>();

        for (Map<String, Object> input : itemInputs) {
            Long itemId = Long.valueOf(input.get("itemId").toString());
            Integer qty = Integer.valueOf(input.get("quantity").toString());
            Item item = itemRepository.findById(itemId)
                    .orElseThrow(() -> new IllegalArgumentException("Item not found: " + itemId));

            BigDecimal price = input.containsKey("unitPrice")
                    ? new BigDecimal(input.get("unitPrice").toString())
                    : item.getSellingPrice();

            OrderItem oi = new OrderItem(order, item, qty, price);
            total = total.add(oi.getLineTotal());
            items.add(oi);
        }

        order.setTotalAmount(total);
        order.setItems(items);

        return orderRepository.save(order);
    }

    @Transactional
    public Order updateOrderStatus(Long orderId, Order.OrderStatus status, String notes) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));
        order.setStatus(status);
        if (notes != null && !notes.isBlank()) {
            order.setNotes(order.getNotes() + " | " + notes);
        }
        return orderRepository.save(order);
    }

    @Transactional
    public Invoice generateGSTInvoice(Long orderId, User createdBy) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new IllegalArgumentException("Order not found: " + orderId));

        Party customer = order.getCustomer();
        boolean isInterstate = !FACTORY_STATE.equalsIgnoreCase(customer.getState());
        String placeOfSupply = customer.getStateCode() + "-" + customer.getState();

        String fy = "2024-25";
        long count = invoiceRepository.countByFinancialYear(fy);
        String invoiceNumber = String.format("INV/%s/%04d", fy, count + 1);

        Invoice invoice = new Invoice();
        invoice.setInvoiceNumber(invoiceNumber);
        invoice.setFinancialYear(fy);
        invoice.setOrder(order);
        invoice.setCustomer(customer);
        invoice.setInvoiceDate(LocalDate.now());
        invoice.setPlaceOfSupply(placeOfSupply);
        invoice.setIsInterstate(isInterstate);
        invoice.setCreatedBy(createdBy);

        BigDecimal totalTaxable = BigDecimal.ZERO;
        BigDecimal totalCgst = BigDecimal.ZERO;
        BigDecimal totalSgst = BigDecimal.ZERO;
        BigDecimal totalIgst = BigDecimal.ZERO;
        BigDecimal grandTotal = BigDecimal.ZERO;

        List<InvoiceItem> invoiceItems = new ArrayList<>();

        for (OrderItem oi : order.getItems()) {
            BigDecimal taxable = oi.getLineTotal();
            BigDecimal gstRate = oi.getItem().getGstRate();

            BigDecimal cgst = BigDecimal.ZERO;
            BigDecimal sgst = BigDecimal.ZERO;
            BigDecimal igst = BigDecimal.ZERO;

            if (isInterstate) {
                igst = taxable.multiply(gstRate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            } else {
                BigDecimal halfRate = gstRate.divide(BigDecimal.valueOf(2), 2, RoundingMode.HALF_UP);
                cgst = taxable.multiply(halfRate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
                sgst = taxable.multiply(halfRate).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
            }

            BigDecimal lineTotal = taxable.add(cgst).add(sgst).add(igst);

            totalTaxable = totalTaxable.add(taxable);
            totalCgst = totalCgst.add(cgst);
            totalSgst = totalSgst.add(sgst);
            totalIgst = totalIgst.add(igst);
            grandTotal = grandTotal.add(lineTotal);

            InvoiceItem ii = new InvoiceItem();
            ii.setInvoice(invoice);
            ii.setItem(oi.getItem());
            ii.setHsnCode(oi.getItem().getHsnCode());
            ii.setQuantity(oi.getQuantity());
            ii.setUnitPrice(oi.getUnitPrice());
            ii.setTaxableValue(taxable);
            ii.setGstRate(gstRate);
            ii.setCgstAmount(cgst);
            ii.setSgstAmount(sgst);
            ii.setIgstAmount(igst);
            ii.setLineTotal(lineTotal);
            invoiceItems.add(ii);
        }

        invoice.setTaxableAmount(totalTaxable);
        invoice.setCgstAmount(totalCgst);
        invoice.setSgstAmount(totalSgst);
        invoice.setIgstAmount(totalIgst);
        invoice.setTotalAmount(grandTotal);
        invoice.setItems(invoiceItems);

        Invoice savedInvoice = invoiceRepository.save(invoice);
        order.setStatus(Order.OrderStatus.INVOICED);
        orderRepository.save(order);

        return savedInvoice;
    }

    @Transactional
    public Invoice recordDispatch(Long invoiceId) {
        Invoice invoice = invoiceRepository.findById(invoiceId)
                .orElseThrow(() -> new IllegalArgumentException("Invoice not found: " + invoiceId));

        Order order = invoice.getOrder();

        for (InvoiceItem item : invoice.getItems()) {
            BigDecimal qty = BigDecimal.valueOf(item.getQuantity());
            BigDecimal currentBal = inventoryService.getCurrentStockBalance(item.getItem().getId());
            BigDecimal newBal = currentBal.subtract(qty);

            StockLedger dispatchEntry = new StockLedger(
                    invoice.getInvoiceDate(),
                    item.getItem(),
                    StockLedger.MovementType.SALES_DISPATCH,
                    "INVOICE",
                    invoice.getInvoiceNumber(),
                    qty.negate(),
                    newBal,
                    item.getUnitPrice(),
                    item.getTaxableValue().negate(),
                    null,
                    null
            );
            stockLedgerRepository.save(dispatchEntry);
        }

        if (order != null) {
            order.setStatus(Order.OrderStatus.DISPATCHED);
            orderRepository.save(order);
        }

        return invoice;
    }

    @Transactional
    public Payment recordPayment(Long customerId, Long invoiceId, BigDecimal amount, String mode, String ref, String notes) {
        Party customer = partyRepository.findById(customerId)
                .orElseThrow(() -> new IllegalArgumentException("Customer not found: " + customerId));

        Invoice invoice = invoiceId != null ? invoiceRepository.findById(invoiceId).orElse(null) : null;
        long count = paymentRepository.count();
        LocalDate now = LocalDate.now();
        String paymentNumber = String.format("PAY/%d/%04d", now.getYear(), count + 1);

        Payment payment = new Payment();
        payment.setPaymentNumber(paymentNumber);
        payment.setCustomer(customer);
        payment.setInvoice(invoice);
        payment.setPaymentDate(now);
        payment.setAmount(amount);
        payment.setPaymentMode(mode != null ? mode : "bank_transfer");
        payment.setReferenceNumber(ref);
        payment.setNotes(notes);

        return paymentRepository.save(payment);
    }

    public BigDecimal getCustomerOutstanding(Long customerId) {
        BigDecimal invoiced = invoiceRepository.sumTotalInvoicedByCustomer(customerId);
        BigDecimal paid = paymentRepository.sumTotalPaidByCustomer(customerId);
        return invoiced.subtract(paid);
    }
}
