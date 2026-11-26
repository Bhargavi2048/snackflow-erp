package com.snackflow.erp.controller;

import com.snackflow.erp.service.BenchmarkService;
import com.snackflow.erp.service.ReportService;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
public class ReportAndBenchmarkController {

    private final ReportService reportService;
    private final BenchmarkService benchmarkService;

    public ReportAndBenchmarkController(ReportService reportService, BenchmarkService benchmarkService) {
        this.reportService = reportService;
        this.benchmarkService = benchmarkService;
    }

    @GetMapping("/reports/sales")
    public Map<String, Object> getSalesRegister() {
        return reportService.getSalesRegister(null, null);
    }

    @GetMapping("/reports/gst")
    public Map<String, Object> getGstSummary() {
        return reportService.getGstSummary(null, null);
    }

    @GetMapping("/reports/ageing")
    public List<Map<String, Object>> getAgeing() {
        return reportService.getReceivablesAgeing();
    }

    @GetMapping("/reports/tally-xml")
    public ResponseEntity<String> getTallyXml() {
        String xml = reportService.generateTallyXml();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"tally_vouchers.xml\"")
                .contentType(MediaType.APPLICATION_XML)
                .body(xml);
    }

    @PostMapping("/benchmark/run")
    public Map<String, Object> runBenchmark() {
        return benchmarkService.runSection5Benchmark();
    }
}
