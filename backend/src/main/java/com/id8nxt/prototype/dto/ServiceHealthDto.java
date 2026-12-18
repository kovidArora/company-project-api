package com.id8nxt.prototype.dto;

import java.time.LocalDateTime;

public record ServiceHealthDto(
        Long serviceId,
        String serviceName,
        Integer serviceIndex,
        String currentStatus,
        long activeIssuesCount,
        long maintenanceIssuesCount,
        LocalDateTime latestOutageTime
) {
}
