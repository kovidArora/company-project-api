package com.id8nxt.prototype.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record DailyTrendPoint(
        LocalDate date,
        long totalDailyUsers,
        long totalCurrentUsers,
        long totalOutages,
        BigDecimal totalExpenditure,
        boolean dailyUsersImputed,
        boolean currentUsersImputed,
        boolean outagesImputed,
        boolean expenditureImputed
) {
}
