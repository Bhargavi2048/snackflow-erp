package com.snackflow.erp.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "stock_ledger", indexes = {
    @Index(name = "idx_ledger_item", columnList = "item_id"),
    @Index(name = "idx_ledger_date", columnList = "transactionDate")
})
public class StockLedger {

    public enum MovementType {
        OPENING,
        PURCHASE,
        PRODUCTION_ISSUE,
        PRODUCTION_RECEIPT,
        SALES_DISPATCH,
        ADJUSTMENT
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate transactionDate = LocalDate.now();

    @ManyToOne(optional = false)
    @JoinColumn(name = "item_id", nullable = false)
    private Item item;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MovementType movementType;

    @Column(nullable = false)
    private String referenceType;

    @Column(nullable = false)
    private String referenceId;

    @Column(nullable = false, precision = 12, scale = 4)
    private BigDecimal quantityChange;

    @Column(nullable = false, precision = 12, scale = 4)
    private BigDecimal runningBalance;

    @Column(nullable = false, precision = 12, scale = 4)
    private BigDecimal unitRate = BigDecimal.ZERO;

    @Column(nullable = false, precision = 14, scale = 2)
    private BigDecimal totalValue = BigDecimal.ZERO;

    private String batchNumber;

    private LocalDate expiryDate;

    private LocalDateTime createdAt = LocalDateTime.now();

    public StockLedger() {}

    public StockLedger(LocalDate transactionDate, Item item, MovementType movementType, String referenceType,
                       String referenceId, BigDecimal quantityChange, BigDecimal runningBalance,
                       BigDecimal unitRate, BigDecimal totalValue, String batchNumber, LocalDate expiryDate) {
        this.transactionDate = transactionDate;
        this.item = item;
        this.movementType = movementType;
        this.referenceType = referenceType;
        this.referenceId = referenceId;
        this.quantityChange = quantityChange;
        this.runningBalance = runningBalance;
        this.unitRate = unitRate;
        this.totalValue = totalValue;
        this.batchNumber = batchNumber;
        this.expiryDate = expiryDate;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public LocalDate getTransactionDate() { return transactionDate; }
    public void setTransactionDate(LocalDate transactionDate) { this.transactionDate = transactionDate; }

    public Item getItem() { return item; }
    public void setItem(Item item) { this.item = item; }

    public MovementType getMovementType() { return movementType; }
    public void setMovementType(MovementType movementType) { this.movementType = movementType; }

    public String getReferenceType() { return referenceType; }
    public void setReferenceType(String referenceType) { this.referenceType = referenceType; }

    public String getReferenceId() { return referenceId; }
    public void setReferenceId(String referenceId) { this.referenceId = referenceId; }

    public BigDecimal getQuantityChange() { return quantityChange; }
    public void setQuantityChange(BigDecimal quantityChange) { this.quantityChange = quantityChange; }

    public BigDecimal getRunningBalance() { return runningBalance; }
    public void setRunningBalance(BigDecimal runningBalance) { this.runningBalance = runningBalance; }

    public BigDecimal getUnitRate() { return unitRate; }
    public void setUnitRate(BigDecimal unitRate) { this.unitRate = unitRate; }

    public BigDecimal getTotalValue() { return totalValue; }
    public void setTotalValue(BigDecimal totalValue) { this.totalValue = totalValue; }

    public String getBatchNumber() { return batchNumber; }
    public void setBatchNumber(String batchNumber) { this.batchNumber = batchNumber; }

    public LocalDate getExpiryDate() { return expiryDate; }
    public void setExpiryDate(LocalDate expiryDate) { this.expiryDate = expiryDate; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
