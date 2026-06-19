package com.carbazaar.backend.config;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

@Service
public class RedisCacheService {

    private static final Logger log = LoggerFactory.getLogger(RedisCacheService.class);
    
    private final Map<String, CacheEntry> cache = new ConcurrentHashMap<>();
    private final AtomicInteger hits = new AtomicInteger(0);
    private final AtomicInteger misses = new AtomicInteger(0);

    @Getter
    @AllArgsConstructor
    public static class CacheEntry {
        private final Object value;
        private final LocalDateTime expiryTime;
    }

    public void put(String key, Object value, long ttlSeconds) {
        LocalDateTime expiry = LocalDateTime.now().plusSeconds(ttlSeconds);
        cache.put(key, new CacheEntry(value, expiry));
        log.info("[REDIS CACHE] SET key: '{}', expires in {}s", key, ttlSeconds);
    }

    @SuppressWarnings("unchecked")
    public <T> Optional<T> get(String key, Class<T> clazz) {
        CacheEntry entry = cache.get(key);
        if (entry == null) {
            misses.incrementAndGet();
            log.info("[REDIS CACHE] MISS key: '{}'", key);
            return Optional.empty();
        }

        if (entry.getExpiryTime().isBefore(LocalDateTime.now())) {
            cache.remove(key);
            misses.incrementAndGet();
            log.info("[REDIS CACHE] EXPIRED key: '{}'", key);
            return Optional.empty();
        }

        hits.incrementAndGet();
        log.info("[REDIS CACHE] HIT key: '{}'", key);
        return Optional.of((T) entry.getValue());
    }

    public void evict(String key) {
        if (cache.remove(key) != null) {
            log.info("[REDIS CACHE] EVICT key: '{}'", key);
        }
    }

    public void clear() {
        cache.clear();
        hits.set(0);
        misses.set(0);
        log.info("[REDIS CACHE] FLUSHALL - Cache Cleared");
    }

    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("hits", hits.get());
        stats.put("misses", misses.get());
        stats.put("size", cache.size());
        
        List<Map<String, String>> keysList = new ArrayList<>();
        cache.forEach((k, v) -> {
            Map<String, String> keyInfo = new HashMap<>();
            keyInfo.put("key", k);
            keyInfo.put("type", v.getValue() != null ? v.getValue().getClass().getSimpleName() : "null");
            keyInfo.put("expiresAt", v.getExpiryTime().toString());
            keysList.add(keyInfo);
        });
        stats.put("keys", keysList);
        return stats;
    }
}
