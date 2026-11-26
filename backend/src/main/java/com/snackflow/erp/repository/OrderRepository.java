package com.snackflow.erp.repository;

import com.snackflow.erp.model.Order;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrderRepository extends JpaRepository<Order, Long> {
    Optional<Order> findByOrderNumber(String orderNumber);
    List<Order> findBySalesmanIdOrderByIdDesc(Long salesmanId);
    List<Order> findAllByOrderByIdDesc();
}
