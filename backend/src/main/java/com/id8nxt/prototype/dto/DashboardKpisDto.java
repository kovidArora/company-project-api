package com.id8nxt.prototype.dto;

import java.math.BigDecimal;

public record DashboardKpisDto(
        long totalServices,
        long outagesToday,
        long outagesInRange,
        BigDecimal expenditureInRange
) {
}
