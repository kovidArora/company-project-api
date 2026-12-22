
package com.id8nxt.prototype;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.id8nxt.prototype.entity.ServiceEntity;
import com.id8nxt.prototype.repository.DailyServiceMetricRepository;
import com.id8nxt.prototype.repository.ServiceOutageRepository;
import com.id8nxt.prototype.repository.ServiceRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyLong;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest
@Import(com.id8nxt.prototype.exception.GlobalExceptionHandler.class)
class DashboardEntryValidationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @MockBean
    private DailyServiceMetricRepository dailyMetricRepository;

    @MockBean
    private ServiceRepository serviceRepository;

    @MockBean
    private ServiceOutageRepository outageRepository;

    private static final long MAX_INT = Integer.MAX_VALUE;

    @BeforeEach
    void setUp() {
        ServiceEntity service = org.mockito.Mockito.mock(ServiceEntity.class);
        when(service.getId()).thenReturn(1L);

        when(serviceRepository.findById(1L))
                .thenReturn(Optional.of(service));

        when(dailyMetricRepository.findByServiceIdAndMetricDate(
                anyLong(), any(LocalDate.class)))
                .thenReturn(Optional.empty());

        when(dailyMetricRepository.save(any()))
                .thenAnswer(invocation -> invocation.getArgument(0));

        when(outageRepository.save(any()))
                .thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    void shouldValidateAllFiveMetricsAtTheirBoundaries() throws Exception {

        String[] fields = {
                "outagesCount",
                "outageLoss",
                "expenditure",
                "dailyUsers",
                "currentUserCount"
        };

        long[] values = {
                -1,
                0,
                MAX_INT - 1,
                MAX_INT,
                MAX_INT + 1,
                999999999999L
        };

        for (String field : fields) {
            for (long value : values) {

                Map<String, Object> request = new HashMap<>();

                request.put("serviceId", 1);
                request.put("metricDate", "2026-12-22");
                request.put("dailyUsers", 0);
                request.put("currentUserCount", 0);
                request.put("outagesCount", 1);
                request.put("outageLoss", BigDecimal.ZERO);
                request.put("expenditure", BigDecimal.ZERO);
                request.put("status", "FIXED");

                // Use BigDecimal for monetary fields.
                // Integer fields are sent as whole JSON numbers.
                if (field.equals("outageLoss")
                        || field.equals("expenditure")) {
                    request.put(field, BigDecimal.valueOf(value));
                } else {
                    request.put(field, value);
                }

                boolean shouldBeAccepted =
                        value >= 0 && value <= MAX_INT;

                mockMvc.perform(post("/api/dashboard/entries")
                                .contentType(MediaType.APPLICATION_JSON)
                                .content(objectMapper.writeValueAsString(request)))
                        .andExpect(
                                shouldBeAccepted
                                        ? status().isOk()
                                        : status().isBadRequest()
                        );
            }
        }
    }
}
