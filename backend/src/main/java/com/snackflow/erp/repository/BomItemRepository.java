package com.snackflow.erp.repository;

import com.snackflow.erp.model.BomItem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BomItemRepository extends JpaRepository<BomItem, Long> {
    List<BomItem> findByRecipeId(Long recipeId);
}
