package com.snackflow.erp.repository;

import com.snackflow.erp.model.ProductionMaterial;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ProductionMaterialRepository extends JpaRepository<ProductionMaterial, Long> {
    List<ProductionMaterial> findByRunId(Long runId);
}
