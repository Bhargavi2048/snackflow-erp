package com.snackflow.erp.repository;

import com.snackflow.erp.model.BomRecipe;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BomRecipeRepository extends JpaRepository<BomRecipe, Long> {
    Optional<BomRecipe> findByProductId(Long productId);
    List<BomRecipe> findAllByOrderByNameAsc();
}
