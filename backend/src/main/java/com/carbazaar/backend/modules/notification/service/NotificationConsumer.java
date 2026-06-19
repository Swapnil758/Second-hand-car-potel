package com.carbazaar.backend.modules.notification.service;

import com.carbazaar.backend.config.KafkaMockService;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class NotificationConsumer {

    private static final Logger log = LoggerFactory.getLogger(NotificationConsumer.class);

    @Autowired
    private NotificationService notificationService;

    @Autowired
    private ObjectMapper objectMapper;

    @Async
    @EventListener
    public void handleKafkaEvent(KafkaMockService.KafkaEvent event) {
        log.info("[KAFKA CONSUMER] RECEIVED event on topic '{}'", event.getTopic());
        
        try {
            JsonNode payload = objectMapper.readTree(event.getPayload());
            
            switch (event.getTopic()) {
                case "user-registrations":
                    handleUserRegistration(payload);
                    break;
                case "car-listings":
                    handleCarListing(payload);
                    break;
                case "booking-events":
                    handleBookingEvent(payload);
                    break;
                case "negotiation-events":
                    handleNegotiationEvent(payload);
                    break;
                case "payment-events":
                    handlePaymentEvent(payload);
                    break;
                default:
                    log.warn("[KAFKA CONSUMER] Unknown event topic: {}", event.getTopic());
            }
        } catch (Exception e) {
            log.error("[KAFKA CONSUMER] Error parsing event payload for topic: " + event.getTopic(), e);
        }
    }

    private void handleUserRegistration(JsonNode payload) {
        UUID userId = UUID.fromString(payload.get("userId").asText());
        String name = payload.get("name").asText();
        String email = payload.get("email").asText();
        
        log.info("[KAFKA CONSUMER] [EMAIL SERVICE] sending Welcome Email to {} ({})", name, email);
        notificationService.createNotification(userId, "Welcome to CarBazaar! Your registration is successful.", "EMAIL");
    }

    private void handleCarListing(JsonNode payload) {
        if (payload.has("action") && "DELETED".equals(payload.get("action").asText())) {
            return;
        }

        UUID carId = UUID.fromString(payload.get("carId").asText());
        
        if (payload.has("action") && "UPDATED".equals(payload.get("action").asText())) {
            log.info("[KAFKA CONSUMER] Car listing updated: {}", carId);
            return;
        }

        UUID sellerId = UUID.fromString(payload.get("sellerId").asText());
        String brand = payload.get("brand").asText();
        String model = payload.get("model").asText();
        
        log.info("[KAFKA CONSUMER] [PUSH NOTIFICATION] Notifying admins of new listing: {} {}", brand, model);
        notificationService.createNotification(sellerId, String.format("Your listing for %s %s is pending admin approval.", brand, model), "PUSH");
    }

    private void handleBookingEvent(JsonNode payload) {
        UUID bookingId = UUID.fromString(payload.get("bookingId").asText());
        UUID customerId = UUID.fromString(payload.get("customerId").asText());
        UUID sellerId = UUID.fromString(payload.get("sellerId").asText());
        String action = payload.get("action").asText();

        if ("CREATED".equals(action)) {
            log.info("[KAFKA CONSUMER] [SMS SERVICE] Sending confirmation SMS to customer: {}", customerId);
            notificationService.createNotification(customerId, "Your test drive request has been submitted. Awaiting seller approval.", "SMS");
            notificationService.createNotification(sellerId, "You have a new test drive booking request. Review it now.", "PUSH");
        } else if ("APPROVED".equals(action)) {
            log.info("[KAFKA CONSUMER] [EMAIL SERVICE] Booking approved! Sending confirmation email to customer: {}", customerId);
            notificationService.createNotification(customerId, "Congratulations! Your test drive request has been APPROVED.", "EMAIL");
        } else if ("CANCELLED".equals(action)) {
            log.info("[KAFKA CONSUMER] Booking cancelled: {}", bookingId);
            notificationService.createNotification(customerId, "Your booking has been cancelled.", "PUSH");
            notificationService.createNotification(sellerId, "A booking has been cancelled.", "PUSH");
        }
    }

    private void handleNegotiationEvent(JsonNode payload) {
        UUID buyerId = UUID.fromString(payload.get("buyerId").asText());
        UUID sellerId = UUID.fromString(payload.get("sellerId").asText());
        double amount = payload.get("offerAmount").asDouble();
        String action = payload.get("action").asText();

        if ("CREATED".equals(action)) {
            log.info("[KAFKA CONSUMER] [PUSH NOTIFICATION] Seller received new offer: ₹{}", amount);
            notificationService.createNotification(sellerId, String.format("You received a new offer of ₹%,.2f on your car.", amount), "PUSH");
            notificationService.createNotification(buyerId, String.format("Your offer of ₹%,.2f has been submitted to the seller.", amount), "PUSH");
        } else if ("ACCEPTED".equals(action)) {
            log.info("[KAFKA CONSUMER] [EMAIL SERVICE] Offer accepted! Notifying buyer: {}", buyerId);
            notificationService.createNotification(buyerId, String.format("Great news! The seller has ACCEPTED your offer of ₹%,.2f. Proceed to booking.", amount), "EMAIL");
        } else if ("REJECTED".equals(action)) {
            log.info("[KAFKA CONSUMER] Offer rejected: {}", buyerId);
            notificationService.createNotification(buyerId, String.format("The seller has REJECTED your offer of ₹%,.2f.", amount), "PUSH");
        }
    }

    private void handlePaymentEvent(JsonNode payload) {
        UUID userId = UUID.fromString(payload.get("userId").asText());
        double amount = payload.get("amount").asDouble();
        String txnId = payload.get("transactionId").asText();

        log.info("[KAFKA CONSUMER] [EMAIL SERVICE] Payment Receipt sent for TXN: {}", txnId);
        notificationService.createNotification(userId, String.format("Payment of ₹%,.2f received successfully. Transaction ID: %s", amount, txnId), "EMAIL");
    }
}
