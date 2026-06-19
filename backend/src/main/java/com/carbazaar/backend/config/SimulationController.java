package com.carbazaar.backend.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:5173")
public class SimulationController {

    @Autowired
    private RedisCacheService redisCacheService;

    @Autowired
    private KafkaMockService kafkaMockService;

    @GetMapping("/cache/stats")
    public ResponseEntity<Map<String, Object>> getCacheStats() {
        return ResponseEntity.ok(redisCacheService.getStats());
    }

    @PostMapping("/cache/clear")
    public ResponseEntity<String> clearCache() {
        redisCacheService.clear();
        return ResponseEntity.ok("Redis Cache Cleared successfully");
    }

    @GetMapping("/events/history")
    public ResponseEntity<List<KafkaMockService.KafkaEvent>> getEventHistory() {
        return ResponseEntity.ok(kafkaMockService.getEventHistory());
    }

    @PostMapping("/events/publish")
    public ResponseEntity<String> publishTestEvent(@RequestBody Map<String, String> body) {
        String topic = body.getOrDefault("topic", "test-topic");
        String payload = body.getOrDefault("payload", "{}");
        kafkaMockService.send(topic, payload);
        return ResponseEntity.ok("Event published successfully");
    }
}
