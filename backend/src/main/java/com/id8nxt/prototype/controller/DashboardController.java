package com.id8nxt.prototype.controller;

import com.id8nxt.prototype.dto.CreateServiceRequest;
import com.id8nxt.prototype.dto.DailyTrendPoint;
import com.id8nxt.prototype.dto.DashboardKpisDto;
import com.id8nxt.prototype.dto.DashboardSummaryResponse;
import com.id8nxt.prototype.dto.DashboardSummaryResponse.MetricItem;
import com.id8nxt.prototype.dto.OutageStatusSummaryDto;
import com.id8nxt.prototype.dto.RecentOutageDto;
import com.id8nxt.prototype.dto.RecordEntryRequest;
import com.id8nxt.prototype.dto.ServiceHealthDto;
import com.id8nxt.prototype.dto.ServiceOptionDto;
import com.id8nxt.prototype.dto.UnderperformingServiceDto;
import com.id8nxt.prototype.entity.DailyServiceMetric;
import com.id8nxt.prototype.entity.ServiceEntity;
import com.id8nxt.prototype.entity.ServiceOutage;
import com.id8nxt.prototype.repository.DailyServiceMetricRepository;
import com.id8nxt.prototype.repository.ServiceOutageRepository;
import com.id8nxt.prototype.repository.ServiceRepository;
import org.springframework.http.HttpStatus;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;


@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {
    private static final BigDecimal MAX_METRIC_VALUE =
        BigDecimal.valueOf(Integer.MAX_VALUE);

    private final DailyServiceMetricRepository dailyMetricRepository;
    private final ServiceRepository serviceRepository;
    private final ServiceOutageRepository outageRepository;

    public DashboardController(
            DailyServiceMetricRepository dailyMetricRepository,
            ServiceRepository serviceRepository,
            ServiceOutageRepository outageRepository
    ) {
        this.dailyMetricRepository = dailyMetricRepository;
        this.serviceRepository = serviceRepository;
        this.outageRepository = outageRepository;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "ok", "service", "com.id8nxt.prototype");
    }

    @GetMapping("/services")
    public List<ServiceOptionDto> getServices() {
        return serviceRepository.findAllByOrderByServiceIndexAsc().stream()
                .map(s -> new ServiceOptionDto(s.getId(), s.getName(), s.getServiceIndex()))
                .toList();
    }

    @PostMapping("/services")
    @Transactional
    public ServiceOptionDto createService(@RequestBody CreateServiceRequest request) {
        if (request == null || request.name() == null || request.name().trim().isEmpty()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Service name is required");
        }
        String trimmedName = request.name().trim();
        if (trimmedName.length() > 30) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Service name must be 30 characters or fewer");
        }

        List<ServiceEntity> existing = serviceRepository.findAllByOrderByServiceIndexAsc();
        boolean duplicate = existing.stream()
                .anyMatch(s -> s.getName().equalsIgnoreCase(trimmedName));
        if (duplicate) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Service already exists");
        }

        int nextIndex = existing.stream()
                .mapToInt(ServiceEntity::getServiceIndex)
                .max()
                .orElse(0) + 1;

        ServiceEntity saved = serviceRepository.save(
                new ServiceEntity(trimmedName, nextIndex, LocalDate.now())
        );
        return new ServiceOptionDto(saved.getId(), saved.getName(), saved.getServiceIndex());
    }

    @GetMapping("/last-30-days")
    public List<DailyTrendPoint> getLast30Days(
            @RequestParam(required = false) Long serviceId,
            @RequestParam(defaultValue = "30") int days
    ) {
        int clampedDays = Math.max(1, Math.min(days, 30));
        LocalDate latestDate = serviceId == null
                ? dailyMetricRepository.findLatestMetricDate()
                : dailyMetricRepository.findLatestMetricDateByServiceId(serviceId);

        if (latestDate == null) {
            return List.of();
        }

        LocalDate fromDate = latestDate.minusDays(clampedDays - 1L);
        List<DailyServiceMetric> rows = serviceId == null
                ? dailyMetricRepository.findRecentWithService(fromDate)
                : dailyMetricRepository.findRecentByServiceId(serviceId, fromDate);

        if (rows.isEmpty()) {
            return List.of();
        }

        double avgDailyUsers = averageNonNullInt(rows.stream().map(DailyServiceMetric::getDailyUsers).toList());
        double avgCurrentUsers = averageNonNullInt(rows.stream().map(DailyServiceMetric::getCurrentUserCount).toList());
        double avgExpenditure = averageNonNullBigDecimal(rows.stream().map(DailyServiceMetric::getExpenditure).toList());

        Map<LocalDate, List<DailyServiceMetric>> byDate = new TreeMap<>();
        for (DailyServiceMetric row : rows) {
            byDate.computeIfAbsent(row.getMetricDate(), k -> new ArrayList<>()).add(row);
        }

        List<DailyTrendPoint> points = new ArrayList<>();
        for (Map.Entry<LocalDate, List<DailyServiceMetric>> entry : byDate.entrySet()) {
            long totalDaily = 0;
            long totalCurrent = 0;
            long totalOutages = 0;
            BigDecimal totalExp = BigDecimal.ZERO;

            boolean dailyImputed = false;
            boolean currentImputed = false;
            boolean outagesImputed = false;
            boolean expImputed = false;

            for (DailyServiceMetric m : entry.getValue()) {
                if (m.getDailyUsers() == null) {
                    dailyImputed = true;
                    totalDaily += Math.round(avgDailyUsers);
                } else {
                    totalDaily += m.getDailyUsers();
                }

                if (m.getCurrentUserCount() == null) {
                    currentImputed = true;
                    totalCurrent += Math.round(avgCurrentUsers);
                } else {
                    totalCurrent += m.getCurrentUserCount();
                }

                if (m.getOutagesCount() == null) {
                    outagesImputed = true;
                } else {
                    totalOutages += m.getOutagesCount();
                }

                if (m.getExpenditure() == null) {
                    expImputed = true;
                    totalExp = totalExp.add(BigDecimal.valueOf(avgExpenditure));
                } else {
                    totalExp = totalExp.add(m.getExpenditure());
                }
            }

            points.add(new DailyTrendPoint(
                    entry.getKey(),
                    totalDaily,
                    totalCurrent,
                    totalOutages,
                    totalExp.setScale(2, RoundingMode.HALF_UP),
                    dailyImputed,
                    currentImputed,
                    outagesImputed,
                    expImputed
            ));
        }

        return points;
    }

    @GetMapping("/underperforming")
    public List<UnderperformingServiceDto> getUnderperformingServices(
            @RequestParam(defaultValue = "30") int days,
            @RequestParam(defaultValue = "totalDailyUsers") String metric
    ) {
        int clampedDays = Math.max(1, Math.min(days, 30));
        LocalDate latestDate = dailyMetricRepository.findLatestMetricDate();
        if (latestDate == null) {
            return List.of();
        }

        LocalDate fromDate = latestDate.minusDays(clampedDays - 1L);
        List<DailyServiceMetric> rows = dailyMetricRepository.findRecentWithService(fromDate);

        Map<Long, List<DailyServiceMetric>> byService = new LinkedHashMap<>();
        for (DailyServiceMetric row : rows) {
            byService.computeIfAbsent(row.getService().getId(), k -> new ArrayList<>()).add(row);
        }

        boolean reverseMetric = "totalExpenditure".equals(metric) || "totalOutages".equals(metric);
        List<UnderperformingCandidate> candidates = new ArrayList<>();

        for (List<DailyServiceMetric> serviceRows : byService.values()) {
            if (serviceRows.size() < 2) {
                continue;
            }
            serviceRows.sort(Comparator.comparing(DailyServiceMetric::getMetricDate));

            double avgServiceMetric = computeServiceMetricAverage(serviceRows, metric);
            DailyServiceMetric first = serviceRows.get(0);
            DailyServiceMetric last = serviceRows.get(serviceRows.size() - 1);

            double firstVal = extractMetricValueSafe(first, metric, avgServiceMetric);
            double lastVal = extractMetricValueSafe(last, metric, avgServiceMetric);

            double percentChange;
            if (firstVal == 0.0) {
                percentChange = lastVal == 0.0 ? 0.0 : (lastVal > 0.0 ? 100.0 : -100.0);
            } else {
                percentChange = ((lastVal - firstVal) / firstVal) * 100.0;
            }

            boolean isUnderperforming = reverseMetric
                    ? lastVal > firstVal
                    : lastVal < firstVal;

            if (isUnderperforming) {
                double degree = Math.abs(percentChange);
                candidates.add(new UnderperformingCandidate(
                        first.getService(),
                        roundTwoDecimals(firstVal),
                        roundTwoDecimals(lastVal),
                        roundTwoDecimals(percentChange),
                        roundTwoDecimals(degree)
                ));
            }
        }

        candidates.sort(Comparator.comparingDouble(UnderperformingCandidate::degree).reversed());

        List<UnderperformingServiceDto> result = new ArrayList<>();
        for (int i = 0; i < candidates.size(); i++) {
            UnderperformingCandidate c = candidates.get(i);
            result.add(new UnderperformingServiceDto(
                    c.service().getId(),
                    c.service().getName(),
                    c.service().getServiceIndex(),
                    c.firstValue(),
                    c.lastValue(),
                    c.percentChange(),
                    c.degree(),
                    i + 1
            ));
        }
        return result;
    }

    private double averageNonNullInt(List<Integer> values) {
        long sum = 0;
        long count = 0;
        for (Integer v : values) {
            if (v != null) {
                sum += v;
                count++;
            }
        }
        return count == 0 ? 0.0 : (double) sum / count;
    }

    private double averageNonNullBigDecimal(List<BigDecimal> values) {
        BigDecimal sum = BigDecimal.ZERO;
        long count = 0;
        for (BigDecimal v : values) {
            if (v != null) {
                sum = sum.add(v);
                count++;
            }
        }
        return count == 0 ? 0.0 : sum.doubleValue() / count;
    }

    private double computeServiceMetricAverage(List<DailyServiceMetric> rows, String metric) {
        if ("totalOutages".equals(metric)) {
            return 0.0;
        }
        double sum = 0.0;
        long count = 0;
        for (DailyServiceMetric row : rows) {
            Number val = switch (metric) {
                case "totalCurrentUsers" -> row.getCurrentUserCount();
                case "totalExpenditure" -> row.getExpenditure();
                default -> row.getDailyUsers();
            };
            if (val != null) {
                sum += val.doubleValue();
                count++;
            }
        }
        return count == 0 ? 0.0 : sum / count;
    }

    private double extractMetricValueSafe(DailyServiceMetric row, String metric, double fallbackAverage) {
        return switch (metric) {
            case "totalCurrentUsers" -> row.getCurrentUserCount() != null ? row.getCurrentUserCount() : fallbackAverage;
            case "totalExpenditure" -> row.getExpenditure() != null ? row.getExpenditure().doubleValue() : fallbackAverage;
            case "totalOutages" -> row.getOutagesCount() != null ? row.getOutagesCount() : 0.0;
            default -> row.getDailyUsers() != null ? row.getDailyUsers() : fallbackAverage;
        };
    }

    private double roundTwoDecimals(double value) {
        return Math.round(value * 100.0) / 100.0;
    }

    private record UnderperformingCandidate(
            ServiceEntity service,
            double firstValue,
            double lastValue,
            double percentChange,
            double degree
    ) {
    }

    @GetMapping("/kpis")
    public DashboardKpisDto getKpis(
            @RequestParam(required = false) Long serviceId,
            @RequestParam(defaultValue = "30") int days
    ) {
        long totalServices = serviceRepository.count();
        int clampedDays = Math.max(1, Math.min(days, 30));
        LocalDate latestDate = serviceId == null
                ? dailyMetricRepository.findLatestMetricDate()
                : dailyMetricRepository.findLatestMetricDateByServiceId(serviceId);

        if (latestDate == null) {
            return new DashboardKpisDto(totalServices, 0, 0, BigDecimal.ZERO);
        }

        LocalDate fromDate = latestDate.minusDays(clampedDays - 1L);
        List<DailyServiceMetric> rows = serviceId == null
                ? dailyMetricRepository.findRecentWithService(fromDate)
                : dailyMetricRepository.findRecentByServiceId(serviceId, fromDate);

        double avgExpenditure = averageNonNullBigDecimal(rows.stream().map(DailyServiceMetric::getExpenditure).toList());
        long outagesToday = 0;
        long outagesInRange = 0;
        BigDecimal expenditureInRange = BigDecimal.ZERO;

        for (DailyServiceMetric row : rows) {
            int outages = row.getOutagesCount() != null ? row.getOutagesCount() : 0;
            outagesInRange += outages;
            if (latestDate.equals(row.getMetricDate())) {
                outagesToday += outages;
            }
            BigDecimal exp = row.getExpenditure() != null
                    ? row.getExpenditure()
                    : BigDecimal.valueOf(avgExpenditure);
            expenditureInRange = expenditureInRange.add(exp);
        }

        return new DashboardKpisDto(
                totalServices,
                outagesToday,
                outagesInRange,
                expenditureInRange.setScale(2, RoundingMode.HALF_UP)
        );
    }

    @GetMapping("/recent-outages")
    public List<RecentOutageDto> getRecentOutages(
            @RequestParam(required = false) Long serviceId,
            @RequestParam(defaultValue = "10") int limit
    ) {
        int clampedLimit = Math.max(1, Math.min(limit, 50));
        List<ServiceOutage> outages = serviceId == null
                ? outageRepository.findAllWithServiceOrderByOutageTimeDesc()
                : outageRepository.findByServiceIdWithServiceOrderByOutageTimeDesc(serviceId);

        return outages.stream()
                .limit(clampedLimit)
                .map(o -> new RecentOutageDto(
                        o.getId(),
                        o.getService().getId(),
                        o.getService().getName(),
                        o.getService().getServiceIndex(),
                        o.getOutageTime(),
                        o.getApproximateLossUsd(),
                        o.getStatus() != null ? o.getStatus() : "FIXED"
                ))
                .toList();
    }

    @GetMapping("/outage-status-summary")
    public OutageStatusSummaryDto getOutageStatusSummary(
            @RequestParam(required = false) Long serviceId
    ) {
        List<ServiceOutage> outages = serviceId == null
                ? outageRepository.findAllWithServiceOrderByOutageTimeDesc()
                : outageRepository.findByServiceIdWithServiceOrderByOutageTimeDesc(serviceId);

        long active = 0;
        long maintenance = 0;
        long fixed = 0;
        for (ServiceOutage o : outages) {
            String status = o.getStatus() != null ? o.getStatus() : "FIXED";
            switch (status) {
                case "ACTIVE" -> active++;
                case "UNDER_MAINTENANCE" -> maintenance++;
                default -> fixed++;
            }
        }
        return new OutageStatusSummaryDto(active, maintenance, fixed, outages.size());
    }

    @GetMapping("/service-health")
    public List<ServiceHealthDto> getServiceHealth() {
        List<ServiceEntity> services = serviceRepository.findAllByOrderByServiceIndexAsc();
        List<ServiceOutage> allOutages = outageRepository.findAllWithServiceOrderByOutageTimeDesc();

        Map<Long, List<ServiceOutage>> outagesByService = new LinkedHashMap<>();
        for (ServiceOutage o : allOutages) {
            outagesByService.computeIfAbsent(o.getService().getId(), k -> new ArrayList<>()).add(o);
        }

        List<ServiceHealthDto> result = new ArrayList<>();
        for (ServiceEntity svc : services) {
            List<ServiceOutage> svcOutages = outagesByService.getOrDefault(svc.getId(), List.of());
            long activeCount = 0;
            long maintenanceCount = 0;
            for (ServiceOutage o : svcOutages) {
                String st = o.getStatus() != null ? o.getStatus() : "FIXED";
                if ("ACTIVE".equals(st)) {
                    activeCount++;
                } else if ("UNDER_MAINTENANCE".equals(st)) {
                    maintenanceCount++;
                }
            }

            String latestStatus = svcOutages.isEmpty()
                    ? "FIXED"
                    : (svcOutages.get(0).getStatus() != null ? svcOutages.get(0).getStatus() : "FIXED");

            String currentStatus = switch (latestStatus) {
                case "ACTIVE" -> "ACTIVE";
                case "UNDER_MAINTENANCE" -> "UNDER_MAINTENANCE";
                default -> "HEALTHY";
            };
            var latestTime = svcOutages.isEmpty() ? null : svcOutages.get(0).getOutageTime();

            result.add(new ServiceHealthDto(
                    svc.getId(),
                    svc.getName(),
                    svc.getServiceIndex(),
                    currentStatus,
                    activeCount,
                    maintenanceCount,
                    latestTime
            ));
        }

        result.sort(Comparator
                .comparingInt((ServiceHealthDto s) -> statusRank(s.currentStatus()))
                .thenComparingInt(ServiceHealthDto::serviceIndex));

        return result;
    }

    private int statusRank(String status) {
        return switch (status) {
            case "ACTIVE" -> 0;
            case "UNDER_MAINTENANCE" -> 1;
            default -> 2;
        };
    }

    @PostMapping("/entries")
    @Transactional
    public Map<String, Object> recordDailyEntry(@RequestBody RecordEntryRequest request) {
        if (request.serviceId() == null
                || request.metricDate() == null
                || request.dailyUsers() == null
                || request.currentUserCount() == null
                || request.outagesCount() == null
                || request.expenditure() == null
                || request.status() == null
                || request.status().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "All required fields must be provided");
        }

                // Reject negative values
        if (request.dailyUsers() < 0
                || request.currentUserCount() < 0
                || request.outagesCount() < 0
                || request.expenditure().compareTo(BigDecimal.ZERO) < 0
                || (request.outageLoss() != null
                    && request.outageLoss().compareTo(BigDecimal.ZERO) < 0)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Numeric values cannot be negative"
            );
        }

        // Reject monetary values exceeding the integer limit
        if (request.expenditure().compareTo(MAX_METRIC_VALUE) > 0
                || (request.outageLoss() != null
                    && request.outageLoss().compareTo(MAX_METRIC_VALUE) > 0)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Metric value exceeds the maximum allowed limit of 2147483647"
            );
        }

        ServiceEntity service = serviceRepository.findById(request.serviceId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Service not found"));

        DailyServiceMetric metric = dailyMetricRepository
                .findByServiceIdAndMetricDate(service.getId(), request.metricDate())
                .orElseGet(() -> new DailyServiceMetric(
                        service,
                        request.metricDate(),
                        request.dailyUsers(),
                        request.outagesCount(),
                        request.expenditure(),
                        request.currentUserCount()
                ));

        metric.setDailyUsers(request.dailyUsers());
        metric.setCurrentUserCount(request.currentUserCount());
        metric.setOutagesCount(request.outagesCount());
        metric.setExpenditure(request.expenditure().setScale(2, RoundingMode.HALF_UP));
        dailyMetricRepository.save(metric);

        String normalizedStatus = switch (request.status().trim().toUpperCase()) {
            case "ACTIVE", "UNDER_MAINTENANCE", "FIXED" -> request.status().trim().toUpperCase();
            default -> throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid status");
        };

        int outagesToCreate = request.outagesCount();
        if (outagesToCreate > 0 || !"FIXED".equals(normalizedStatus)) {
            int count = Math.max(1, Math.min(outagesToCreate, 10));
            LocalDateTime now = request.metricDate().equals(LocalDate.now())
                    ? LocalDateTime.now()
                    : request.metricDate().atTime(12, 0);
            BigDecimal loss = request.outageLoss() != null
                    ? request.outageLoss().setScale(2, RoundingMode.HALF_UP)
                    : BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

            for (int i = 0; i < count; i++) {
                outageRepository.save(new ServiceOutage(service, now.minusMinutes(i * 5L), loss, normalizedStatus));
            }
        }

        return Map.of("saved", true, "serviceId", service.getId(), "metricDate", request.metricDate().toString());
    }

    @GetMapping("/summary")
    public DashboardSummaryResponse getSummary() {
        return new DashboardSummaryResponse(
                "operational",
                1284,
                18,
                42950.75,
                List.of(
                        new MetricItem("API Uptime", "99.98%", "+0.02%"),
                        new MetricItem("Avg Response Time", "42ms", "-5ms"),
                        new MetricItem("New Signups", "142", "+12%")
                )
        );
    }
}
