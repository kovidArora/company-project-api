package com.id8nxt.prototype.repository;

import com.id8nxt.prototype.entity.ServiceOutage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ServiceOutageRepository extends JpaRepository<ServiceOutage, Long> {

    @Query("SELECT o FROM ServiceOutage o JOIN FETCH o.service ORDER BY o.outageTime DESC")
    List<ServiceOutage> findAllWithServiceOrderByOutageTimeDesc();

    @Query("SELECT o FROM ServiceOutage o JOIN FETCH o.service WHERE o.service.id = :serviceId ORDER BY o.outageTime DESC")
    List<ServiceOutage> findByServiceIdWithServiceOrderByOutageTimeDesc(@Param("serviceId") Long serviceId);
}
