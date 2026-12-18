package com.id8nxt.prototype.dto;

import java.util.List;

public record DashboardSummaryResponse(
        String status,
        int totalUsers,
        int activeProjects,
        double monthlyRevenue,
        List<MetricItem> recentMetrics
) {
    public record MetricItem(String label, String value, String trend) {
    }
}
