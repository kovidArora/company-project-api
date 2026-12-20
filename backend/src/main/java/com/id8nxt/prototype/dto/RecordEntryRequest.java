package com.id8nxt.prototype.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record RecordEntryRequest(
        Long serviceId,
        LocalDate metricDate,
        Integer dailyUsers,
        Integer currentUserCount,
        Integer outagesCount,
        BigDecimal expenditure,
        String status,
        BigDecimal outageLoss
) {
}
