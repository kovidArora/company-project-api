package com.id8nxt.prototype.repository;

import com.id8nxt.prototype.entity.ServiceEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ServiceRepository extends JpaRepository<ServiceEntity, Long> {
    List<ServiceEntity> findAllByOrderByServiceIndexAsc();
}
