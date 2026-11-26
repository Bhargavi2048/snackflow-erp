package com.snackflow.erp.repository;

import com.snackflow.erp.model.Item;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ItemRepository extends JpaRepository<Item, Long> {
    Optional<Item> findByCode(String code);
    List<Item> findByCategoryOrderByNameAsc(Item.Category category);
    List<Item> findAllByOrderByCategoryAscNameAsc();
}
