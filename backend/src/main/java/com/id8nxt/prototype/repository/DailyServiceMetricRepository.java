package com.id8nxt.prototype.repository;

import com.id8nxt.prototype.entity.DailyServiceMetric;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface DailyServiceMetricRepository extends JpaRepository<DailyServiceMetric, Long> {

    Optional<DailyServiceMetric> findByServiceIdAndMetricDate(Long serviceId, LocalDate metricDate);

    @Query("SELECT d FROM DailyServiceMetric d JOIN FETCH d.service WHERE d.metricDate >= :fromDate ORDER BY d.metricDate DESC, d.service.serviceIndex ASC")
    List<DailyServiceMetric> findRecentWithService(@Param("fromDate") LocalDate fromDate);

    @Query("SELECT d FROM DailyServiceMetric d JOIN FETCH d.service WHERE d.service.id = :serviceId AND d.metricDate >= :fromDate ORDER BY d.metricDate DESC")
    List<DailyServiceMetric> findRecentByServiceId(@Param("serviceId") Long serviceId, @Param("fromDate") LocalDate fromDate);

    @Query("SELECT MAX(d.metricDate) FROM DailyServiceMetric d")
    LocalDate findLatestMetricDate();

    @Query("SELECT MAX(d.metricDate) FROM DailyServiceMetric d WHERE d.service.id = :serviceId")
    LocalDate findLatestMetricDateByServiceId(@Param("serviceId") Long serviceId);

    List<DailyServiceMetric> findByMetricDate(LocalDate metricDate);
}
