package com.carbazaar.backend.modules.booking.controller;

import com.carbazaar.backend.modules.booking.model.Booking;
import com.carbazaar.backend.modules.booking.model.BookingStatus;
import com.carbazaar.backend.modules.booking.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/bookings")
@CrossOrigin(origins = "http://localhost:5173")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @PostMapping("/request")
    public ResponseEntity<Booking> requestBooking(@RequestBody Map<String, Object> body, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        UUID carId = UUID.fromString((String) body.get("carId"));
        LocalDateTime bookingDate = LocalDateTime.parse((String) body.get("bookingDate"));
        return ResponseEntity.ok(bookingService.requestBooking(carId, bookingDate, principal.getName()));
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Booking> updateBookingStatus(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body,
            Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        BookingStatus status = BookingStatus.valueOf(body.get("status").toUpperCase());
        return ResponseEntity.ok(bookingService.updateBookingStatus(id, status, principal.getName()));
    }

    @GetMapping("/my")
    public ResponseEntity<List<Booking>> getMyBookings(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(bookingService.getCustomerBookings(principal.getName()));
    }

    @GetMapping("/requests")
    public ResponseEntity<List<Booking>> getBookingRequests(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(bookingService.getSellerBookings(principal.getName()));
    }
}
