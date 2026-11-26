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
public class InventoryService {

    private final ItemRepository itemRepository;
    private final StockLedgerRepository stockLedgerRepository;
    private final PurchaseRepository purchaseRepository;
    private final PartyRepository partyRepository;

    public InventoryService(ItemRepository itemRepository,
                            StockLedgerRepository stockLedgerRepository,
                            PurchaseRepository purchaseRepository,
                            PartyRepository partyRepository) {
        this.itemRepository = itemRepository;
        this.stockLedgerRepository = stockLedgerRepository;
        this.purchaseRepository = purchaseRepository;
        this.partyRepository = partyRepository;
    }

    public BigDecimal getCurrentStockBalance(Long itemId) {
        return stockLedgerRepository.calculateCurrentStockBalance(itemId);
    }

    public List<Map<String, Object>> getAllStockBalances() {
        List<Item> items = itemRepository.findAllByOrderByCategoryAscNameAsc();
        List<Map<String, Object>> result = new ArrayList<>();

        for (Item item : items) {
            BigDecimal balance = getCurrentStockBalance(item.getId());
            BigDecimal latestRate = calculateWeightedAverageCost(item.getId());

            Map<String, Object> map = new HashMap<>();
            map.put("id", item.getId());
            map.put("code", item.getCode());
            map.put("name", item.getName());
            map.put("category", item.getCategory().name());
            map.put("unit", item.getUnit().name());
            map.put("hsnCode", item.getHsnCode());
            map.put("currentBalance", balance);
            map.put("reorderLevel", item.getReorderLevel());
            map.put("sellingPrice", item.getSellingPrice());
            map.put("latestRate", latestRate);
            map.put("isLowStock", balance.compareTo(item.getReorderLevel()) <= 0);

            result.add(map);
        }
        return result;
    }

    public List<StockLedger> getStockLedger(Long itemId, LocalDate startDate, LocalDate endDate) {
        if (itemId != null) {
            return stockLedgerRepository.findByItemIdOrderByTransactionDateAscIdAsc(itemId);
        } else if (startDate != null && endDate != null) {
            return stockLedgerRepository.findByTransactionDateBetweenOrderByTransactionDateAscIdAsc(startDate, endDate);
        } else {
            return stockLedgerRepository.findAllByOrderByTransactionDateAscIdAsc();
        }
    }

    public BigDecimal calculateWeightedAverageCost(Long itemId) {
        List<StockLedger> inflows = stockLedgerRepository.findInflowsByItem(itemId);
        BigDecimal totalQty = BigDecimal.ZERO;
        BigDecimal totalVal = BigDecimal.ZERO;

        for (StockLedger sl : inflows) {
            totalQty = totalQty.add(sl.getQuantityChange());
            totalVal = totalVal.add(sl.getQuantityChange().multiply(sl.getUnitRate()));
        }

        if (totalQty.compareTo(BigDecimal.ZERO) == 0) {
            Item item = itemRepository.findById(itemId).orElse(null);
            return item != null ? item.getSellingPrice() : BigDecimal.ZERO;
        }

        return totalVal.divide(totalQty, 4, RoundingMode.HALF_UP);
    }

    @Transactional
    public Purchase recordPurchase(Long supplierId, Long itemId, BigDecimal quantity, BigDecimal unitRate, LocalDate purchaseDate, String notes) {
        Party supplier = partyRepository.findById(supplierId)
                .orElseThrow(() -> new IllegalArgumentException("Supplier not found: " + supplierId));
        Item item = itemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Item not found: " + itemId));

        LocalDate date = purchaseDate != null ? purchaseDate : LocalDate.now();
        BigDecimal totalAmount = quantity.multiply(unitRate).setScale(2, RoundingMode.HALF_UP);

        long count = purchaseRepository.count();
        String purchaseNumber = String.format("PO/%d/%04d", date.getYear(), count + 1);

        Purchase purchase = new Purchase();
        purchase.setPurchaseNumber(purchaseNumber);
        purchase.setSupplier(supplier);
        purchase.setItem(item);
        purchase.setPurchaseDate(date);
        purchase.setQuantity(quantity);
        purchase.setUnitRate(unitRate);
        purchase.setTotalAmount(totalAmount);
        purchase.setNotes(notes);

        Purchase savedPurchase = purchaseRepository.save(purchase);

        // Update stock ledger atomically
        BigDecimal currentBal = getCurrentStockBalance(itemId);
        BigDecimal newBal = currentBal.add(quantity);

        StockLedger ledgerEntry = new StockLedger(
                date,
                item,
                StockLedger.MovementType.PURCHASE,
                "PURCHASE",
                purchaseNumber,
                quantity,
                newBal,
                unitRate,
                totalAmount,
                "BATCH-PUR-" + savedPurchase.getId(),
                null
        );
        stockLedgerRepository.save(ledgerEntry);

        return savedPurchase;
    }
}
