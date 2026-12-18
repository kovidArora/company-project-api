package com.id8nxt.prototype.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record RecentOutageDto(
        Long id,
        Long serviceId,
        String serviceName,
        Integer serviceIndex,
        LocalDateTime outageTime,
        BigDecimal approximateLossUsd,
        String status
) {
}
