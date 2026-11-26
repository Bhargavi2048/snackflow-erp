package com.snackflow.erp.repository;

import com.snackflow.erp.model.Invoice;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Repository
public interface InvoiceRepository extends JpaRepository<Invoice, Long> {
    Optional<Invoice> findByInvoiceNumber(String invoiceNumber);
    List<Invoice> findByCustomerIdOrderByIdDesc(Long customerId);
    List<Invoice> findAllByOrderByIdDesc();

    @Query("SELECT COUNT(i) FROM Invoice i WHERE i.financialYear = :fy")
    long countByFinancialYear(@Param("fy") String financialYear);

    @Query("SELECT COALESCE(SUM(i.totalAmount), 0) FROM Invoice i WHERE i.customer.id = :customerId AND i.status = 'POSTED'")
    BigDecimal sumTotalInvoicedByCustomer(@Param("customerId") Long customerId);
}
