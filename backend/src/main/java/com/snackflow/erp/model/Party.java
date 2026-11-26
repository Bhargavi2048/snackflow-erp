package com.snackflow.erp.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "parties")
public class Party {

    public enum PartyType {
        CUSTOMER,
        SUPPLIER
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false)
    private String code;

    @Column(nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private PartyType type;

    private String gstin;

    @Column(nullable = false)
    private String state = "Tamil Nadu";

    @Column(nullable = false)
    private String stateCode = "33";

    private String address;

    private String phone;

    private BigDecimal creditLimit = BigDecimal.ZERO;

    private LocalDateTime createdAt = LocalDateTime.now();

    public Party() {}

    public Party(String code, String name, PartyType type, String gstin, String state, String stateCode, String address, String phone) {
        this.code = code;
        this.name = name;
        this.type = type;
        this.gstin = gstin;
        this.state = state;
        this.stateCode = stateCode;
        this.address = address;
        this.phone = phone;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getCode() { return code; }
    public void setCode(String code) { this.code = code; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public PartyType getType() { return type; }
    public void setType(PartyType type) { this.type = type; }

    public String getGstin() { return gstin; }
    public void setGstin(String gstin) { this.gstin = gstin; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getStateCode() { return stateCode; }
    public void setStateCode(String stateCode) { this.stateCode = stateCode; }

    public String getAddress() { return address; }
    public void setAddress(String address) { this.address = address; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public BigDecimal getCreditLimit() { return creditLimit; }
    public void setCreditLimit(BigDecimal creditLimit) { this.creditLimit = creditLimit; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
