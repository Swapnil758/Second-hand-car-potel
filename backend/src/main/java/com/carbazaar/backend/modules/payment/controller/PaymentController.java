package com.carbazaar.backend.modules.payment.controller;

import com.carbazaar.backend.modules.payment.model.Payment;
import com.carbazaar.backend.modules.payment.service.PaymentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/payments")
@CrossOrigin(origins = "http://localhost:5173")
public class PaymentController {

    @Autowired
    private PaymentService paymentService;

    @PostMapping("/charge")
    public ResponseEntity<Payment> processPayment(@RequestBody Map<String, Object> body, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        UUID bookingId = UUID.fromString((String) body.get("bookingId"));
        Double amount = Double.valueOf(body.get("amount").toString());
        String gateway = (String) body.getOrDefault("gateway", "stripe");
        return ResponseEntity.ok(paymentService.processPayment(bookingId, amount, gateway, principal.getName()));
    }

    @GetMapping("/my")
    public ResponseEntity<List<Payment>> getMyPayments(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(paymentService.getMyPayments(principal.getName()));
    }
}
