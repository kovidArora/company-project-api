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

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
        name = "service_outages",
        indexes = @Index(name = "idx_outage_service_time", columnList = "service_id, outage_time")
)
public class ServiceOutage {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "service_id", nullable = false)
    private ServiceEntity service;

    @Column(name = "outage_time", nullable = false)
    private LocalDateTime outageTime;

    @Column(name = "approximate_loss_usd", precision = 12, scale = 2, nullable = true)    
    private BigDecimal approximateLossUsd;

    @Column(name = "status", length = 30)
    private String status;

    public ServiceOutage() {
    }

    public ServiceOutage(
            ServiceEntity service,
            LocalDateTime outageTime,
            BigDecimal approximateLossUsd,
            String status
    ) {
        this.service = service;
        this.outageTime = outageTime;
        this.approximateLossUsd = approximateLossUsd;
        this.status = status;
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

    public LocalDateTime getOutageTime() {
        return outageTime;
    }

    public void setOutageTime(LocalDateTime outageTime) {
        this.outageTime = outageTime;
    }

    public BigDecimal getApproximateLossUsd() {
        return approximateLossUsd;
    }

    public void setApproximateLossUsd(BigDecimal approximateLossUsd) {
        this.approximateLossUsd = approximateLossUsd;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
