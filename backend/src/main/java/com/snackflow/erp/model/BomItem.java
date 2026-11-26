package com.snackflow.erp.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "bom_items")
public class BomItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "recipe_id", nullable = false)
    @JsonIgnore
    private BomRecipe recipe;

    @ManyToOne(optional = false)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    @Column(nullable = false, precision = 12, scale = 4)
    private BigDecimal standardQuantity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Item.Unit unit;

    public BomItem() {}

    public BomItem(BomRecipe recipe, Item item, BigDecimal standardQuantity, Item.Unit unit) {
        this.recipe = recipe;
        this.item = item;
        this.standardQuantity = standardQuantity;
        this.unit = unit;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public BomRecipe getRecipe() { return recipe; }
    public void setRecipe(BomRecipe recipe) { this.recipe = recipe; }

    public Item getItem() { return item; }
    public void setItem(Item item) { this.item = item; }

    public BigDecimal getStandardQuantity() { return standardQuantity; }
    public void setStandardQuantity(BigDecimal standardQuantity) { this.standardQuantity = standardQuantity; }

    public Item.Unit getUnit() { return unit; }
    public void setUnit(Item.Unit unit) { this.unit = unit; }
}
