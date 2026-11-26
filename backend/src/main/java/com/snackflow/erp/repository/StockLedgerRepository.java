package com.snackflow.erp.repository;

import com.snackflow.erp.model.StockLedger;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface StockLedgerRepository extends JpaRepository<StockLedger, Long> {

    @Query("SELECT COALESCE(SUM(s.quantityChange), 0) FROM StockLedger s WHERE s.item.id = :itemId")
    BigDecimal calculateCurrentStockBalance(@Param("itemId") Long itemId);

    List<StockLedger> findByItemIdOrderByTransactionDateAscIdAsc(Long itemId);

    List<StockLedger> findByTransactionDateBetweenOrderByTransactionDateAscIdAsc(LocalDate start, LocalDate end);

    List<StockLedger> findAllByOrderByTransactionDateAscIdAsc();

    @Query("SELECT s FROM StockLedger s WHERE s.item.id = :itemId AND s.quantityChange > 0 AND s.unitRate > 0 ORDER BY s.id ASC")
    List<StockLedger> findInflowsByItem(@Param("itemId") Long itemId);
}
