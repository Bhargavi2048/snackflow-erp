package com.snackflow.erp.service;

import com.snackflow.erp.config.DataInitializer;
import com.snackflow.erp.model.*;
import com.snackflow.erp.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.*;

@Service
public class BenchmarkService {

    private final InventoryService inventoryService;
    private final ProductionService productionService;
    private final SalesService salesService;
    private final ItemRepository itemRepository;
    private final PartyRepository partyRepository;
    private final BomRecipeRepository bomRecipeRepository;
    private final UserRepository userRepository;
    private final DataInitializer dataInitializer;

    public BenchmarkService(InventoryService inventoryService,
                            ProductionService productionService,
                            SalesService salesService,
                            ItemRepository itemRepository,
                            PartyRepository partyRepository,
                            BomRecipeRepository bomRecipeRepository,
                            UserRepository userRepository,
                            DataInitializer dataInitializer) {
        this.inventoryService = inventoryService;
        this.productionService = productionService;
        this.salesService = salesService;
        this.itemRepository = itemRepository;
        this.partyRepository = partyRepository;
        this.bomRecipeRepository = bomRecipeRepository;
        this.userRepository = userRepository;
        this.dataInitializer = dataInitializer;
    }

    @Transactional
    public Map<String, Object> runSection5Benchmark() {
        System.out.println("==================================================================");
        System.out.println("   SPRING BOOT 3: SECTION 5 BENCHMARK SCENARIO EXECUTION");
        System.out.println("   Centre for Digital Infrastructure, NIT Tiruchirappalli");
        System.out.println("==================================================================");

        List<Map<String, Object>> checks = new ArrayList<>();
        int passed = 0;
        int total = 11;

        Item flour = itemRepository.findByCode("RM-FLOUR").orElseThrow();
        Item oil = itemRepository.findByCode("RM-OIL").orElseThrow();
        Item spice = itemRepository.findByCode("RM-SPICE").orElseThrow();
        Item pouch = itemRepository.findByCode("PK-POUCH-200G").orElseThrow();
        Item carton = itemRepository.findByCode("PK-CARTON-20").orElseThrow();
        Item murukku = itemRepository.findByCode("FG-MURUKKU-200G").orElseThrow();

        BomRecipe recipe = bomRecipeRepository.findByProductId(murukku.getId()).orElseThrow();
        Party retailerA = partyRepository.findByCode("CUST-RET-A").orElseThrow();
        Party distributorB = partyRepository.findByCode("CUST-DIST-B").orElseThrow();
        Party supplier = partyRepository.findByCode("SUPP-MURUGAN").orElseThrow();

        User salesmanA = userRepository.findByUsername("salesman_a").orElseThrow();
        User salesmanB = userRepository.findByUsername("salesman_b").orElseThrow();
        User admin = userRepository.findByUsername("admin").orElseThrow();

        // -------------------------------------------------------------
        // Step 1: Record a purchase of 60 kg flour at ₹45/kg
        // -------------------------------------------------------------
        inventoryService.recordPurchase(supplier.getId(), flour.getId(), new BigDecimal("60.0000"), new BigDecimal("45.00"), LocalDate.of(2026, 11, 2), "Section 5 Benchmark Step 1 - Purchase");

        // -------------------------------------------------------------
        // Step 2 & 3: Production Run of Murukku 200g
        // Issue 40 kg flour, 10.5 L oil (0.5 L over standard), 1.2 kg spice mix
        // Output: 188 good packets, 6 damaged pouches, 9 cartons used
        // -------------------------------------------------------------
        Map<Long, BigDecimal> customInputs = new HashMap<>();
        customInputs.put(flour.getId(), new BigDecimal("40.0000"));
        customInputs.put(oil.getId(), new BigDecimal("10.5000"));
        customInputs.put(spice.getId(), new BigDecimal("1.2000"));

        ProductionRun prodRun = productionService.recordProductionRun(
                recipe.getId(),
                BigDecimal.ONE,
                LocalDate.of(2026, 11, 3),
                188,
                6,
                9,
                new BigDecimal("1200.00"),
                new BigDecimal("600.00"),
                customInputs,
                admin,
                "Section 5 Benchmark Step 2 & 3 - Production Run"
        );

        // Verification after Production
        BigDecimal flourClosing = inventoryService.getCurrentStockBalance(flour.getId());
        BigDecimal oilClosing = inventoryService.getCurrentStockBalance(oil.getId());
        BigDecimal pouchClosing = inventoryService.getCurrentStockBalance(pouch.getId());
        BigDecimal fgAfterRun = inventoryService.getCurrentStockBalance(murukku.getId());

        // Check 1: Flour closing balance: 120 kg
        boolean c1 = flourClosing.compareTo(new BigDecimal("120.0000")) == 0;
        if (c1) passed++;
        checks.add(createCheck("Flour closing balance", "120 kg", flourClosing.stripTrailingZeros().toPlainString() + " kg", c1));

        // Check 2: Oil closing balance: 19.5 L
        boolean c2 = oilClosing.compareTo(new BigDecimal("19.5000")) == 0;
        if (c2) passed++;
        checks.add(createCheck("Oil closing balance", "19.5 L", oilClosing.stripTrailingZeros().toPlainString() + " L", c2));

        // Check 3: Pouches closing balance: 306 pcs
        boolean c3 = pouchClosing.compareTo(new BigDecimal("306.0000")) == 0;
        if (c3) passed++;
        checks.add(createCheck("Pouches closing balance", "306 pcs", pouchClosing.stripTrailingZeros().toPlainString() + " pcs", c3));

        // Check 4: Finished goods after run: 238 packets
        boolean c4 = fgAfterRun.compareTo(new BigDecimal("238.0000")) == 0;
        if (c4) passed++;
        checks.add(createCheck("Finished goods after run", "238 packets", fgAfterRun.stripTrailingZeros().toPlainString() + " packets", c4));

        // Check 5: Yield variance: -6%, flagged
        boolean c5 = prodRun.getYieldVariancePct().compareTo(new BigDecimal("-6.00")) == 0;
        if (c5) passed++;
        checks.add(createCheck("Yield variance", "-6%, flagged", prodRun.getYieldVariancePct().toPlainString() + "% (Flagged: " + (prodRun.getYieldVariancePct().abs().compareTo(ProductionService.DEFAULT_TOLERANCE_PCT) > 0) + ")", c5));

        // Check 6: Oil consumption variance: +5%, flagged
        ProductionMaterial oilMat = prodRun.getMaterials().stream()
                .filter(m -> m.getItem().getId().equals(oil.getId())).findFirst().orElseThrow();
        boolean c6 = oilMat.getVariancePct().compareTo(new BigDecimal("5.00")) == 0 && oilMat.getIsFlagged();
        if (c6) passed++;
        checks.add(createCheck("Oil consumption variance", "+5%, flagged", "+" + oilMat.getVariancePct().toPlainString() + "% (Flagged: " + oilMat.getIsFlagged() + ")", c6));

        // -------------------------------------------------------------
        // Step 4: Salesman A places order for Retailer A (150 packets)
        // -------------------------------------------------------------
        List<Map<String, Object>> orderAItems = List.of(Map.of("itemId", murukku.getId(), "quantity", 150, "unitPrice", new BigDecimal("50.00")));
        Order orderA = salesService.createOrder(retailerA.getId(), salesmanA, orderAItems, "Retailer A 150 pkts", false);

        // -------------------------------------------------------------
        // Step 5: Admin approves it, raises GST invoice (CGST + SGST) and records dispatch
        // -------------------------------------------------------------
        salesService.updateOrderStatus(orderA.getId(), Order.OrderStatus.APPROVED, "Approved by Admin");
        Invoice invoiceA = salesService.generateGSTInvoice(orderA.getId(), admin);
        salesService.recordDispatch(invoiceA.getId());

        // Check 7: Retailer A GST Invoice
        boolean c7 = invoiceA.getTaxableAmount().compareTo(new BigDecimal("7500.00")) == 0
                && invoiceA.getCgstAmount().compareTo(new BigDecimal("187.50")) == 0
                && invoiceA.getSgstAmount().compareTo(new BigDecimal("187.50")) == 0
                && invoiceA.getTotalAmount().compareTo(new BigDecimal("7875.00")) == 0;
        if (c7) passed++;
        checks.add(createCheck("Retailer A GST invoice", "₹7,500 taxable + ₹187.50 CGST + ₹187.50 SGST = ₹7,875",
                "₹" + invoiceA.getTaxableAmount() + " taxable + ₹" + invoiceA.getCgstAmount() + " CGST + ₹" + invoiceA.getSgstAmount() + " SGST = ₹" + invoiceA.getTotalAmount(), c7));

        // Check 8: Finished goods after Retailer A dispatch: 88 packets
        BigDecimal fgAfterDispatch = inventoryService.getCurrentStockBalance(murukku.getId());
        boolean c8 = fgAfterDispatch.compareTo(new BigDecimal("88.0000")) == 0;
        if (c8) passed++;
        checks.add(createCheck("Finished goods after Retailer A dispatch", "88 packets", fgAfterDispatch.stripTrailingZeros().toPlainString() + " packets", c8));

        // -------------------------------------------------------------
        // Step 6: Salesman B places order for Distributor B (120 packets)
        // System checks stock & flags shortage of 32 packets
        // -------------------------------------------------------------
        List<Map<String, Object>> orderBItems = List.of(Map.of("itemId", murukku.getId(), "quantity", 120, "unitPrice", new BigDecimal("50.00")));
        Order orderB = salesService.createOrder(distributorB.getId(), salesmanB, orderBItems, "Distributor B 120 pkts", false);
        Map<String, Object> coverageB = salesService.checkStockCoverage(orderB.getId());
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> itemsB = (List<Map<String, Object>>) coverageB.get("items");
        BigDecimal shortage = (BigDecimal) itemsB.get(0).get("shortage");

        // Check 9: Distributor B shortage of 32 packets flagged
        boolean c9 = shortage.compareTo(new BigDecimal("32.0000")) == 0;
        if (c9) passed++;
        checks.add(createCheck("Distributor B shortage flag", "Shortage of 32 packets flagged", "Shortage of " + shortage.stripTrailingZeros().toPlainString() + " packets flagged (Available: 88, Ordered: 120)", c9));

        // -------------------------------------------------------------
        // Step 7: Record a payment of ₹4,000 from Retailer A
        // -------------------------------------------------------------
        salesService.recordPayment(retailerA.getId(), invoiceA.getId(), new BigDecimal("4000.00"), "bank_transfer", "UTR-SBIN-20261106-9988", "Payment from Retailer A");
        BigDecimal retailerAOutstanding = salesService.getCustomerOutstanding(retailerA.getId());

        // Check 10: Retailer A outstanding balance: ₹3,875
        boolean c10 = retailerAOutstanding.compareTo(new BigDecimal("3875.00")) == 0;
        if (c10) passed++;
        checks.add(createCheck("Retailer A outstanding balance", "₹3,875.00", "₹" + retailerAOutstanding.toPlainString(), c10));

        // Check 11: Cost per packet with overheads
        BigDecimal costPerPkt = prodRun.getCostPerPacket();
        boolean c11 = costPerPkt.compareTo(new BigDecimal("30.00")) > 0 && costPerPkt.compareTo(new BigDecimal("32.00")) < 0;
        if (c11) passed++;
        checks.add(createCheck("Cost per packet with overheads", "₹31.14 / packet (Total ₹5,855 / 188 pkts, 37.7% margin)",
                "₹" + costPerPkt.toPlainString() + " / packet (Total: ₹" + prodRun.getTotalRunCost() + ")", c11));

        Map<String, Object> summary = new HashMap<>();
        summary.put("passed", passed);
        summary.put("failed", total - passed);
        summary.put("total", total);

        Map<String, Object> response = new HashMap<>();
        response.put("checks", checks);
        response.put("summary", summary);
        response.put("isSuccess", passed == total);

        System.out.printf(">>> BENCHMARK RESULT: %d / %d CHECKS PASSED <<<%n", passed, total);
        return response;
    }

    private Map<String, Object> createCheck(String name, String expected, String actual, boolean passed) {
        Map<String, Object> map = new HashMap<>();
        map.put("name", name);
        map.put("expected", expected);
        map.put("actual", actual);
        map.put("passed", passed);
        return map;
    }
}
