package com.snackflow.erp;

import com.snackflow.erp.service.BenchmarkService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class BenchmarkTest {

    @Autowired
    private BenchmarkService benchmarkService;

    @Test
    void testSection5BenchmarkScenario() {
        Map<String, Object> result = benchmarkService.runSection5Benchmark();
        assertNotNull(result);
        assertEquals(Boolean.TRUE, result.get("isSuccess"), "All 11 criteria in Section 5 must pass!");

        @SuppressWarnings("unchecked")
        Map<String, Object> summary = (Map<String, Object>) result.get("summary");
        assertEquals(11, summary.get("passed"), "Exactly 11 checks must pass!");
        assertEquals(0, summary.get("failed"), "Zero checks must fail!");
    }
}
