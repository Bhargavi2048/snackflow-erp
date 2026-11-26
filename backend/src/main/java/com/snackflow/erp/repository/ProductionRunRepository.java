package com.snackflow.erp.repository;

import com.snackflow.erp.model.ProductionRun;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductionRunRepository extends JpaRepository<ProductionRun, Long> {
    Optional<ProductionRun> findByRunNumber(String runNumber);
    List<ProductionRun> findAllByOrderByIdDesc();
}
