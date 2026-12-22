package com.id8nxt.prototype.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

import java.math.BigDecimal;
import java.time.LocalDate;

@Entity
@Table(
        name = "daily_service_metrics",
        uniqueConstraints = @UniqueConstraint(columnNames = {"service_id", "metric_date"}),
        indexes = @Index(name = "idx_daily_metric_date", columnList = "metric_date")
)
public class DailyServiceMetric {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "service_id", nullable = false)
    private ServiceEntity service;

    @Column(name = "metric_date", nullable = false)
    private LocalDate metricDate;

    @Column(name = "daily_users", nullable = true)
    private Integer dailyUsers;

    @Column(name = "outages_count", nullable = true)
    private Integer outagesCount;

    @Column(name = "expenditure", nullable = true, precision = 12, scale = 2)
    private BigDecimal expenditure;

    @Column(name = "current_user_count", nullable = true)
    private Integer currentUserCount;

    public DailyServiceMetric() {
    }

    public DailyServiceMetric(
            ServiceEntity service,
            LocalDate metricDate,
            Integer dailyUsers,
            Integer outagesCount,
            BigDecimal expenditure,
            Integer currentUserCount
    ) {
        this.service = service;
        this.metricDate = metricDate;
        this.dailyUsers = dailyUsers;
        this.outagesCount = outagesCount;
        this.expenditure = expenditure;
        this.currentUserCount = currentUserCount;
    }

    public Long getId() {
        return id;
    }

    public ServiceEntity getService() {
        return service;
    }

    public void setService(ServiceEntity service) {
        this.service = service;
    }

    public LocalDate getMetricDate() {
        return metricDate;
    }

    public void setMetricDate(LocalDate metricDate) {
        this.metricDate = metricDate;
    }

    public Integer getDailyUsers() {
        return dailyUsers;
    }

    public void setDailyUsers(Integer dailyUsers) {
        this.dailyUsers = dailyUsers;
    }

    public Integer getOutagesCount() {
        return outagesCount;
    }

    public void setOutagesCount(Integer outagesCount) {
        this.outagesCount = outagesCount;
    }

    public BigDecimal getExpenditure() {
        return expenditure;
    }

    public void setExpenditure(BigDecimal expenditure) {
        this.expenditure = expenditure;
    }

    public Integer getCurrentUserCount() {
        return currentUserCount;
    }

    public void setCurrentUserCount(Integer currentUserCount) {
        this.currentUserCount = currentUserCount;
    }
}
