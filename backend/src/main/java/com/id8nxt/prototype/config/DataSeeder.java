package com.id8nxt.prototype.config;

import com.id8nxt.prototype.entity.DailyServiceMetric;
import com.id8nxt.prototype.entity.ServiceEntity;
import com.id8nxt.prototype.entity.ServiceOutage;
import com.id8nxt.prototype.repository.DailyServiceMetricRepository;
import com.id8nxt.prototype.repository.ServiceOutageRepository;
import com.id8nxt.prototype.repository.ServiceRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final int DAYS_TO_SEED = 55;

    private final ServiceRepository serviceRepository;
    private final DailyServiceMetricRepository dailyMetricRepository;
    private final ServiceOutageRepository outageRepository;

    public DataSeeder(
            ServiceRepository serviceRepository,
            DailyServiceMetricRepository dailyMetricRepository,
            ServiceOutageRepository outageRepository
    ) {
        this.serviceRepository = serviceRepository;
        this.dailyMetricRepository = dailyMetricRepository;
        this.outageRepository = outageRepository;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (serviceRepository.count() == 0) {
            LocalDate today = LocalDate.now();
            List<ServiceEntity> services = seedServices(today);
            seedDailyMetricsAndOutages(services, today);
            return;
        }

        List<ServiceOutage> existingOutages = outageRepository.findAll();
        boolean hasNullStatus = existingOutages.stream().anyMatch(o -> o.getStatus() == null);
        if (hasNullStatus) {
            Random statusRandom = new Random(99L);
            for (ServiceOutage outage : existingOutages) {
                outage.setStatus(pickOutageStatus(statusRandom));
            }
            outageRepository.saveAll(existingOutages);
        }
    }

    private String pickOutageStatus(Random random) {
        int roll = random.nextInt(100);
        if (roll < 60) {
            return "FIXED";
        }
        if (roll < 85) {
            return "UNDER_MAINTENANCE";
        }
        return "ACTIVE";
    }

    private List<ServiceEntity> seedServices(LocalDate today) {
        List<String> names = List.of(
                "Auth Gateway",
                "Billing Engine",
                "Analytics Pipeline",
                "Notification Hub",
                "Search Indexer",
                "Media Storage",
                "API Gateway",
                "Reporting Service"
        );

        List<ServiceEntity> toSave = new ArrayList<>();
        for (int i = 0; i < names.size(); i++) {
            LocalDate createdAt = today.minusDays(180L - (i * 15L));
            toSave.add(new ServiceEntity(names.get(i), i + 1, createdAt));
        }
        return serviceRepository.saveAll(toSave);
    }

    private void seedDailyMetricsAndOutages(List<ServiceEntity> services, LocalDate today) {
        Random random = new Random(42L);
        List<DailyServiceMetric> metrics = new ArrayList<>();
        List<ServiceOutage> outages = new ArrayList<>();

        for (int dayOffset = DAYS_TO_SEED - 1; dayOffset >= 0; dayOffset--) {
            LocalDate date = today.minusDays(dayOffset);

            for (ServiceEntity service : services) {
                Integer dailyUsers = random.nextInt(25) == 0 ? null : 100 + random.nextInt(6901); // ~4% null, else 100 - 7000
                Integer currentUserCount = random.nextInt(25) == 0 ? null : 300 + random.nextInt(4701); // ~4% null, else 300 - 5000

                // ~12% chance of 1 outage, ~3% chance of 2 outages, otherwise 0 (~4% null)
                int roll = random.nextInt(100);
                Integer outagesCount = random.nextInt(25) == 0
                        ? null
                        : (roll < 3 ? 2 : (roll < 15 ? 1 : 0));

                int baseUsersForCost = dailyUsers != null ? dailyUsers : 2500;
                double rawExpenditure = 50.0 + (baseUsersForCost * 0.14) + (random.nextDouble() * 120.0);
                BigDecimal expenditure = random.nextInt(25) == 0
                        ? null
                        : BigDecimal.valueOf(rawExpenditure).setScale(2, RoundingMode.HALF_UP);

                metrics.add(new DailyServiceMetric(
                        service,
                        date,
                        dailyUsers,
                        outagesCount,
                        expenditure,
                        currentUserCount
                ));

                int actualOutages = outagesCount != null ? outagesCount : 0;
                for (int o = 0; o < actualOutages; o++) {
                    LocalDateTime outageTime = date.atTime(
                            random.nextInt(24),
                            random.nextInt(60),
                            random.nextInt(60)
                    );

                    // ~25% chance of null approximate loss, otherwise $0.00 - $100.00
                    BigDecimal lossUsd = random.nextInt(4) == 0
                            ? null
                            : BigDecimal.valueOf(random.nextDouble() * 100.0).setScale(2, RoundingMode.HALF_UP);

                    String status = pickOutageStatus(random);

                    outages.add(new ServiceOutage(service, outageTime, lossUsd, status));
                }
            }
        }

        dailyMetricRepository.saveAll(metrics);
        outageRepository.saveAll(outages);
    }
}
