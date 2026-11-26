package com.snackflow.erp.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "bom_recipes")
public class BomRecipe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "product_id", nullable = false)
    private Item product;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal batchSize = BigDecimal.ONE;

    @Column(nullable = false)
    private Integer expectedYieldPackets;

    @Column(precision = 5, scale = 2)
    private BigDecimal standardTolerancePct = new BigDecimal("3.00");

    private String notes;

    @OneToMany(mappedBy = "recipe", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<BomItem> items = new ArrayList<>();

    private LocalDateTime createdAt = LocalDateTime.now();

    public BomRecipe() {}

    public BomRecipe(Item product, String name, BigDecimal batchSize, Integer expectedYieldPackets, String notes) {
        this.product = product;
        this.name = name;
        this.batchSize = batchSize;
        this.expectedYieldPackets = expectedYieldPackets;
        this.notes = notes;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Item getProduct() { return product; }
    public void setProduct(Item product) { this.product = product; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public BigDecimal getBatchSize() { return batchSize; }
    public void setBatchSize(BigDecimal batchSize) { this.batchSize = batchSize; }

    public Integer getExpectedYieldPackets() { return expectedYieldPackets; }
    public void setExpectedYieldPackets(Integer expectedYieldPackets) { this.expectedYieldPackets = expectedYieldPackets; }

    public BigDecimal getStandardTolerancePct() { return standardTolerancePct; }
    public void setStandardTolerancePct(BigDecimal standardTolerancePct) { this.standardTolerancePct = standardTolerancePct; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public List<BomItem> getItems() { return items; }
    public void setItems(List<BomItem> items) { this.items = items; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
