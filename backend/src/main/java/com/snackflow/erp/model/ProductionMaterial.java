package com.snackflow.erp.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "production_materials")
public class ProductionMaterial {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "run_id", nullable = false)
    @JsonIgnore
    private ProductionRun run;

    @ManyToOne(optional = false)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    @Column(nullable = false, precision = 12, scale = 4)
    private BigDecimal plannedQuantity;

    @Column(nullable = false, precision = 12, scale = 4)
    private BigDecimal actualQuantity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Item.Unit unit;

    @Column(nullable = false, precision = 12, scale = 4)
    private BigDecimal unitRate;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal totalCost;

    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal variancePct;

    @Column(nullable = false)
    private Boolean isFlagged = false;

    public ProductionMaterial() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public ProductionRun getRun() { return run; }
    public void setRun(ProductionRun run) { this.run = run; }

    public Item getItem() { return item; }
    public void setItem(Item item) { this.item = item; }

    public BigDecimal getPlannedQuantity() { return plannedQuantity; }
    public void setPlannedQuantity(BigDecimal plannedQuantity) { this.plannedQuantity = plannedQuantity; }

    public BigDecimal getActualQuantity() { return actualQuantity; }
    public void setActualQuantity(BigDecimal actualQuantity) { this.actualQuantity = actualQuantity; }

    public Item.Unit getUnit() { return unit; }
    public void setUnit(Item.Unit unit) { this.unit = unit; }

    public BigDecimal getUnitRate() { return unitRate; }
    public void setUnitRate(BigDecimal unitRate) { this.unitRate = unitRate; }

    public BigDecimal getTotalCost() { return totalCost; }
    public void setTotalCost(BigDecimal totalCost) { this.totalCost = totalCost; }

    public BigDecimal getVariancePct() { return variancePct; }
    public void setVariancePct(BigDecimal variancePct) { this.variancePct = variancePct; }

    public Boolean getIsFlagged() { return isFlagged; }
    public void setIsFlagged(Boolean isFlagged) { this.isFlagged = isFlagged; }
}
