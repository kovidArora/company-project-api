package com.id8nxt.prototype.dto;

public record OutageStatusSummaryDto(
        long activeCount,
        long underMaintenanceCount,
        long fixedCount,
        long totalCount
) {
}
