package com.snackflow.erp.controller;

import com.snackflow.erp.model.BomRecipe;
import com.snackflow.erp.model.ProductionRun;
import com.snackflow.erp.repository.BomRecipeRepository;
import com.snackflow.erp.service.ProductionService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/production")
public class ProductionController {

    private final ProductionService productionService;
    private final BomRecipeRepository bomRecipeRepository;

    public ProductionController(ProductionService productionService, BomRecipeRepository bomRecipeRepository) {
        this.productionService = productionService;
        this.bomRecipeRepository = bomRecipeRepository;
    }

    @GetMapping("/runs")
    public List<ProductionRun> getProductionRuns() {
        return productionService.getAllRuns();
    }

    @GetMapping("/recipes")
    public List<BomRecipe> getRecipes() {
        return bomRecipeRepository.findAllByOrderByNameAsc();
    }

    @PostMapping("/runs")
    public ResponseEntity<?> recordProductionRun(@RequestBody Map<String, Object> body) {
        Long recipeId = Long.valueOf(body.get("recipeId").toString());
        BigDecimal batchSize = body.containsKey("batchSize") ? new BigDecimal(body.get("batchSize").toString()) : BigDecimal.ONE;
        Integer actualGood = Integer.valueOf(body.get("actualGoodPackets").toString());
        Integer damaged = body.containsKey("damagedPouches") ? Integer.valueOf(body.get("damagedPouches").toString()) : 0;
        Integer cartons = body.containsKey("cartonsUsed") ? Integer.valueOf(body.get("cartonsUsed").toString()) : 0;
        BigDecimal labour = body.containsKey("labourCost") ? new BigDecimal(body.get("labourCost").toString()) : BigDecimal.ZERO;
        BigDecimal power = body.containsKey("overheadCost") ? new BigDecimal(body.get("overheadCost").toString()) : BigDecimal.ZERO;
        String notes = body.containsKey("notes") ? (String) body.get("notes") : "";

        Map<Long, BigDecimal> customInputs = new HashMap<>();
        if (body.containsKey("materials") && body.get("materials") instanceof List<?> list) {
            for (Object obj : list) {
                if (obj instanceof Map<?, ?> m) {
                    Long itemId = Long.valueOf(m.get("itemId").toString());
                    BigDecimal actualQty = new BigDecimal(m.get("actualQuantity").toString());
                    customInputs.put(itemId, actualQty);
                }
            }
        }

        ProductionRun run = productionService.recordProductionRun(
                recipeId, batchSize, LocalDate.now(), actualGood, damaged, cartons, labour, power, customInputs, null, notes
        );

        return ResponseEntity.ok(run);
    }
}
