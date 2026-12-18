package com.id8nxt.prototype.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDate;

@Entity
@Table(name = "services")
public class ServiceEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "service_index", nullable = false, unique = true)
    private Integer serviceIndex;

    @Column(name = "created_at", nullable = false)
    private LocalDate createdAt;

    public ServiceEntity() {
    }

    public ServiceEntity(String name, Integer serviceIndex, LocalDate createdAt) {
        this.name = name;
        this.serviceIndex = serviceIndex;
        this.createdAt = createdAt;
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getServiceIndex() {
        return serviceIndex;
    }

    public void setServiceIndex(Integer serviceIndex) {
        this.serviceIndex = serviceIndex;
    }

    public LocalDate getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDate createdAt) {
        this.createdAt = createdAt;
    }
}
