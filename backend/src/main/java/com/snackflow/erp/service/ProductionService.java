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
public class ProductionService {

    public static final BigDecimal DEFAULT_TOLERANCE_PCT = new BigDecimal("3.00");

    private final ProductionRunRepository productionRunRepository;
    private final ProductionMaterialRepository productionMaterialRepository;
    private final BomRecipeRepository bomRecipeRepository;
    private final BomItemRepository bomItemRepository;
    private final StockLedgerRepository stockLedgerRepository;
    private final InventoryService inventoryService;

    public ProductionService(ProductionRunRepository productionRunRepository,
                             ProductionMaterialRepository productionMaterialRepository,
                             BomRecipeRepository bomRecipeRepository,
                             BomItemRepository bomItemRepository,
                             StockLedgerRepository stockLedgerRepository,
                             InventoryService inventoryService) {
        this.productionRunRepository = productionRunRepository;
        this.productionMaterialRepository = productionMaterialRepository;
        this.bomRecipeRepository = bomRecipeRepository;
        this.bomItemRepository = bomItemRepository;
        this.stockLedgerRepository = stockLedgerRepository;
        this.inventoryService = inventoryService;
    }

    public List<ProductionRun> getAllRuns() {
        return productionRunRepository.findAllByOrderByIdDesc();
    }

    public Optional<BomRecipe> getRecipe(Long recipeId) {
        return bomRecipeRepository.findById(recipeId);
    }

    @Transactional
    public ProductionRun recordProductionRun(
            Long recipeId,
            BigDecimal batchSize,
            LocalDate runDate,
            Integer actualGoodPackets,
            Integer damagedPouches,
            Integer cartonsUsed,
            BigDecimal labourCost,
            BigDecimal overheadCost,
            Map<Long, BigDecimal> customMaterialInputs,
            User supervisor,
            String notes) {

        BomRecipe recipe = bomRecipeRepository.findById(recipeId)
                .orElseThrow(() -> new IllegalArgumentException("Recipe not found: " + recipeId));

        batchSize = batchSize != null ? batchSize : BigDecimal.ONE;
        LocalDate date = runDate != null ? runDate : LocalDate.now();
        labourCost = labourCost != null ? labourCost : BigDecimal.ZERO;
        overheadCost = overheadCost != null ? overheadCost : BigDecimal.ZERO;
        damagedPouches = damagedPouches != null ? damagedPouches : 0;
        cartonsUsed = cartonsUsed != null ? cartonsUsed : 0;

        int expectedYield = (int) Math.round(recipe.getExpectedYieldPackets() * batchSize.doubleValue());

        // Yield variance %
        double yieldDiff = (double) (actualGoodPackets - expectedYield);
        double yieldVarDouble = (yieldDiff / expectedYield) * 100.0;
        BigDecimal yieldVariancePct = BigDecimal.valueOf(yieldVarDouble).setScale(2, RoundingMode.HALF_UP);

        long count = productionRunRepository.count();
        String runNumber = String.format("RUN/%d/%04d", date.getYear(), count + 1);
        String batchNumber = String.format("BATCH-%d%02d-%03d", date.getYear(), date.getMonthValue(), count + 1);
        LocalDate expiryDate = date.plusDays(90);

        ProductionRun run = new ProductionRun();
        run.setRunNumber(runNumber);
        run.setRecipe(recipe);
        run.setProduct(recipe.getProduct());
        run.setRunDate(date);
        run.setBatchSize(batchSize);
        run.setExpectedYield(expectedYield);
        run.setActualGoodPackets(actualGoodPackets);
        run.setDamagedPouches(damagedPouches);
        run.setCartonsUsed(cartonsUsed);
        run.setYieldVariancePct(yieldVariancePct);
        run.setLabourCost(labourCost);
        run.setOverheadCost(overheadCost);
        run.setSupervisor(supervisor);
        run.setBatchNumber(batchNumber);
        run.setExpiryDate(expiryDate);
        run.setNotes(notes);

        ProductionRun savedRun = productionRunRepository.save(run);

        // Process Materials from Recipe BOM
        List<BomItem> bomItems = bomItemRepository.findByRecipeId(recipeId);
        BigDecimal totalMaterialCost = BigDecimal.ZERO;
        List<ProductionMaterial> materialsList = new ArrayList<>();

        for (BomItem bi : bomItems) {
            BigDecimal plannedQty = bi.getStandardQuantity().multiply(batchSize).setScale(4, RoundingMode.HALF_UP);
            BigDecimal actualQty = plannedQty;

            // Check custom inputs or specific packaging logic
            if (customMaterialInputs != null && customMaterialInputs.containsKey(bi.getItem().getId())) {
                actualQty = customMaterialInputs.get(bi.getItem().getId());
            } else if (bi.getItem().getCode().contains("POUCH")) {
                actualQty = BigDecimal.valueOf(actualGoodPackets + damagedPouches);
            } else if (bi.getItem().getCode().contains("CARTON") && cartonsUsed > 0) {
                actualQty = BigDecimal.valueOf(cartonsUsed);
            }

            BigDecimal unitRate = inventoryService.calculateWeightedAverageCost(bi.getItem().getId());
            BigDecimal materialCost = actualQty.multiply(unitRate).setScale(2, RoundingMode.HALF_UP);
            totalMaterialCost = totalMaterialCost.add(materialCost);

            // Calculate consumption variance %
            BigDecimal diff = actualQty.subtract(plannedQty);
            BigDecimal variancePct = plannedQty.compareTo(BigDecimal.ZERO) > 0
                    ? diff.divide(plannedQty, 4, RoundingMode.HALF_UP).multiply(BigDecimal.valueOf(100)).setScale(2, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO;

            boolean isFlagged = variancePct.abs().compareTo(DEFAULT_TOLERANCE_PCT) > 0;

            ProductionMaterial pm = new ProductionMaterial();
            pm.setRun(savedRun);
            pm.setItem(bi.getItem());
            pm.setPlannedQuantity(plannedQty);
            pm.setActualQuantity(actualQty);
            pm.setUnit(bi.getUnit());
            pm.setUnitRate(unitRate);
            pm.setTotalCost(materialCost);
            pm.setVariancePct(variancePct);
            pm.setIsFlagged(isFlagged);
            materialsList.add(productionMaterialRepository.save(pm));

            // Deduct raw material from Stock Ledger
            BigDecimal currentItemBal = inventoryService.getCurrentStockBalance(bi.getItem().getId());
            BigDecimal newItemBal = currentItemBal.subtract(actualQty);

            StockLedger issueEntry = new StockLedger(
                    date,
                    bi.getItem(),
                    StockLedger.MovementType.PRODUCTION_ISSUE,
                    "PRODUCTION_RUN",
                    runNumber,
                    actualQty.negate(),
                    newItemBal,
                    unitRate,
                    materialCost.negate(),
                    batchNumber,
                    null
            );
            stockLedgerRepository.save(issueEntry);
        }

        // Absorption Costing calculation
        BigDecimal totalOverheads = labourCost.add(overheadCost);
        BigDecimal totalRunCost = totalMaterialCost.add(totalOverheads).setScale(2, RoundingMode.HALF_UP);
        BigDecimal costPerPacket = actualGoodPackets > 0
                ? totalRunCost.divide(BigDecimal.valueOf(actualGoodPackets), 2, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;

        savedRun.setMaterialCost(totalMaterialCost);
        savedRun.setTotalRunCost(totalRunCost);
        savedRun.setCostPerPacket(costPerPacket);
        savedRun.setMaterials(materialsList);

        // Add Finished Goods to Stock Ledger
        BigDecimal currentFgBal = inventoryService.getCurrentStockBalance(recipe.getProduct().getId());
        BigDecimal newFgBal = currentFgBal.add(BigDecimal.valueOf(actualGoodPackets));

        StockLedger receiptEntry = new StockLedger(
                date,
                recipe.getProduct(),
                StockLedger.MovementType.PRODUCTION_RECEIPT,
                "PRODUCTION_RUN",
                runNumber,
                BigDecimal.valueOf(actualGoodPackets),
                newFgBal,
                costPerPacket,
                totalRunCost,
                batchNumber,
                expiryDate
        );
        stockLedgerRepository.save(receiptEntry);

        return productionRunRepository.save(savedRun);
    }
}
