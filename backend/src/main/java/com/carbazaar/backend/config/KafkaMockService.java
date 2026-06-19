package com.carbazaar.backend.config;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.ToString;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

@Service
public class KafkaMockService {

    private static final Logger log = LoggerFactory.getLogger(KafkaMockService.class);

    @Autowired
    private ApplicationEventPublisher eventPublisher;

    private final List<KafkaEvent> eventHistory = Collections.synchronizedList(new ArrayList<>());

    @Getter
    @AllArgsConstructor
    @ToString
    public static class KafkaEvent {
        private final String eventId;
        private final String topic;
        private final String payload;
        private final LocalDateTime timestamp;
    }

    public void send(String topic, String payload) {
        KafkaEvent event = new KafkaEvent(
                UUID.randomUUID().toString(),
                topic,
                payload,
                LocalDateTime.now()
        );
        
        // Add to history (keep history to last 50 entries)
        if (eventHistory.size() > 50) {
            eventHistory.remove(0);
        }
        eventHistory.add(event);

        log.info("[KAFKA BROKER] PUBLISHED: Topic '{}', EventId '{}', Payload: {}", topic, event.getEventId(), payload);

        // Publish as Spring Application Event, which listeners can consume
        eventPublisher.publishEvent(event);
    }

    public List<KafkaEvent> getEventHistory() {
        return new ArrayList<>(eventHistory);
    }
}
