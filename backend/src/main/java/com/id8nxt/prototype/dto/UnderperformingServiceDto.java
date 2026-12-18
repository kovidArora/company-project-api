package com.id8nxt.prototype.dto;

public record UnderperformingServiceDto(
        Long serviceId,
        String serviceName,
        Integer serviceIndex,
        double firstValue,
        double lastValue,
        double percentChange,
        double underperformanceDegree,
        int priority
) {
}
