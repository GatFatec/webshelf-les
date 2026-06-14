package com.webshelf.repository;

import com.webshelf.entity.BlockedCpf;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BlockedCpfRepository extends JpaRepository<BlockedCpf, Long> {
    boolean existsByCpf(String cpf);
}