package com.snackflow.erp.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "production_runs")
public class ProductionRun {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String runNumber;

    @ManyToOne(optional = false)
    @JoinColumn(name = "recipe_id", nullable = false)
    private BomRecipe recipe;

    @ManyToOne(optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Item product;

    @Column(nullable = false)
    private LocalDate runDate = LocalDate.now();

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal batchSize = BigDecimal.ONE;

    @Column(nullable = false)
    private Integer expectedYield;

    @Column(nullable = false)
    private Integer actualGoodPackets;

    private Integer damagedPouches = 0;

    private Integer cartonsUsed = 0;

    @Column(nullable = false, precision = 6, scale = 2)
    private BigDecimal yieldVariancePct;

    @Column(precision = 14, scale = 2)
    private BigDecimal materialCost = BigDecimal.ZERO;

    @Column(precision = 14, scale = 2)
    private BigDecimal labourCost = BigDecimal.ZERO;

    @Column(precision = 14, scale = 2)
    private BigDecimal overheadCost = BigDecimal.ZERO;

    @Column(precision = 14, scale = 2)
    private BigDecimal totalRunCost = BigDecimal.ZERO;

    @Column(precision = 12, scale = 2)
    private BigDecimal costPerPacket = BigDecimal.ZERO;

    private String batchNumber;

    private LocalDate expiryDate;

    private String notes;

    @ManyToOne
    @JoinColumn(name = "supervisor_id")
    private User supervisor;

    @OneToMany(mappedBy = "run", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProductionMaterial> materials = new ArrayList<>();

    private LocalDateTime createdAt = LocalDateTime.now();

    public ProductionRun() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getRunNumber() { return runNumber; }
    public void setRunNumber(String runNumber) { this.runNumber = runNumber; }

    public BomRecipe getRecipe() { return recipe; }
    public void setRecipe(BomRecipe recipe) { this.recipe = recipe; }

    public Item getProduct() { return product; }
    public void setProduct(Item product) { this.product = product; }

    public LocalDate getRunDate() { return runDate; }
    public void setRunDate(LocalDate runDate) { this.runDate = runDate; }

    public BigDecimal getBatchSize() { return batchSize; }
    public void setBatchSize(BigDecimal batchSize) { this.batchSize = batchSize; }

    public Integer getExpectedYield() { return expectedYield; }
    public void setExpectedYield(Integer expectedYield) { this.expectedYield = expectedYield; }

    public Integer getActualGoodPackets() { return actualGoodPackets; }
    public void setActualGoodPackets(Integer actualGoodPackets) { this.actualGoodPackets = actualGoodPackets; }

    public Integer getDamagedPouches() { return damagedPouches; }
    public void setDamagedPouches(Integer damagedPouches) { this.damagedPouches = damagedPouches; }

    public Integer getCartonsUsed() { return cartonsUsed; }
    public void setCartonsUsed(Integer cartonsUsed) { this.cartonsUsed = cartonsUsed; }

    public BigDecimal getYieldVariancePct() { return yieldVariancePct; }
    public void setYieldVariancePct(BigDecimal yieldVariancePct) { this.yieldVariancePct = yieldVariancePct; }

    public BigDecimal getMaterialCost() { return materialCost; }
    public void setMaterialCost(BigDecimal materialCost) { this.materialCost = materialCost; }

    public BigDecimal getLabourCost() { return labourCost; }
    public void setLabourCost(BigDecimal labourCost) { this.labourCost = labourCost; }

    public BigDecimal getOverheadCost() { return overheadCost; }
    public void setOverheadCost(BigDecimal overheadCost) { this.overheadCost = overheadCost; }

    public BigDecimal getTotalRunCost() { return totalRunCost; }
    public void setTotalRunCost(BigDecimal totalRunCost) { this.totalRunCost = totalRunCost; }

    public BigDecimal getCostPerPacket() { return costPerPacket; }
    public void setCostPerPacket(BigDecimal costPerPacket) { this.costPerPacket = costPerPacket; }

    public String getBatchNumber() { return batchNumber; }
    public void setBatchNumber(String batchNumber) { this.batchNumber = batchNumber; }

    public LocalDate getExpiryDate() { return expiryDate; }
    public void setExpiryDate(LocalDate expiryDate) { this.expiryDate = expiryDate; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public User getSupervisor() { return supervisor; }
    public void setSupervisor(User supervisor) { this.supervisor = supervisor; }

    public List<ProductionMaterial> getMaterials() { return materials; }
    public void setMaterials(List<ProductionMaterial> materials) { this.materials = materials; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
