package com.snackflow.erp.repository;

import com.snackflow.erp.model.Party;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PartyRepository extends JpaRepository<Party, Long> {
    Optional<Party> findByCode(String code);
    List<Party> findByTypeOrderByNameAsc(Party.PartyType type);
    List<Party> findAllByOrderByNameAsc();
}
