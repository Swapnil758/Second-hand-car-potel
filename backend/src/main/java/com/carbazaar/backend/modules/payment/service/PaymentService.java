package com.carbazaar.backend.modules.payment.service;

import com.carbazaar.backend.config.KafkaMockService;
import com.carbazaar.backend.modules.booking.model.Booking;
import com.carbazaar.backend.modules.booking.model.BookingStatus;
import com.carbazaar.backend.modules.booking.repository.BookingRepository;
import com.carbazaar.backend.modules.payment.model.Payment;
import com.carbazaar.backend.modules.payment.model.PaymentStatus;
import com.carbazaar.backend.modules.payment.repository.PaymentRepository;
import com.carbazaar.backend.modules.user.model.User;
import com.carbazaar.backend.modules.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class PaymentService {

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private KafkaMockService kafkaMockService;

    public Payment processPayment(UUID bookingId, Double amount, String gateway, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));

        // Simulate interaction with Stripe/Razorpay SDKs
        String transactionId = "TXN-" + gateway.toUpperCase() + "-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        
        Payment payment = Payment.builder()
                .user(user)
                .booking(booking)
                .amount(amount)
                .transactionId(transactionId)
                .status(PaymentStatus.SUCCESS)
                .createdDate(LocalDateTime.now())
                .build();

        payment = paymentRepository.save(payment);

        // Update booking status to COMPLETED
        booking.setStatus(BookingStatus.COMPLETED);
        bookingRepository.save(booking);

        // Publish to Kafka topic
        String payload = String.format("{\"paymentId\":\"%s\", \"userId\":\"%s\", \"bookingId\":\"%s\", \"amount\":%s, \"transactionId\":\"%s\", \"gateway\":\"%s\", \"status\":\"SUCCESS\"}",
                payment.getId(), user.getId(), bookingId, amount, transactionId, gateway);
        kafkaMockService.send("payment-events", payload);

        return payment;
    }

    public List<Payment> getMyPayments(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return paymentRepository.findByUserId(user.getId());
    }

    public List<Payment> getAllPayments() {
        return paymentRepository.findAll();
    }
}
