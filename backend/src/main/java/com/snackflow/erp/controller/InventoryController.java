package com.snackflow.erp.controller;

import com.snackflow.erp.model.Purchase;
import com.snackflow.erp.model.StockLedger;
import com.snackflow.erp.service.InventoryService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/inventory")
public class InventoryController {

    private final InventoryService inventoryService;

    public InventoryController(InventoryService inventoryService) {
        this.inventoryService = inventoryService;
    }

    @GetMapping("/balances")
    public List<Map<String, Object>> getStockBalances() {
        return inventoryService.getAllStockBalances();
    }

    @GetMapping("/ledger")
    public List<StockLedger> getStockLedger(
            @RequestParam(required = false) Long itemId,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate endDate) {
        return inventoryService.getStockLedger(itemId, startDate, endDate);
    }

    @PostMapping("/purchases")
    public ResponseEntity<?> recordPurchase(@RequestBody Map<String, Object> body) {
        Long supplierId = Long.valueOf(body.get("supplierId").toString());
        Long itemId = Long.valueOf(body.get("itemId").toString());
        BigDecimal quantity = new BigDecimal(body.get("quantity").toString());
        BigDecimal unitRate = new BigDecimal(body.get("unitRate").toString());
        String notes = body.containsKey("notes") ? (String) body.get("notes") : "";

        Purchase purchase = inventoryService.recordPurchase(supplierId, itemId, quantity, unitRate, LocalDate.now(), notes);
        return ResponseEntity.ok(purchase);
    }
}
