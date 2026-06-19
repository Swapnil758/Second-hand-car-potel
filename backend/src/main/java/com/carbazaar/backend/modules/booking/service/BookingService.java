package com.carbazaar.backend.modules.booking.service;

import com.carbazaar.backend.config.KafkaMockService;
import com.carbazaar.backend.modules.booking.model.Booking;
import com.carbazaar.backend.modules.booking.model.BookingStatus;
import com.carbazaar.backend.modules.booking.repository.BookingRepository;
import com.carbazaar.backend.modules.car.model.Car;
import com.carbazaar.backend.modules.car.service.CarService;
import com.carbazaar.backend.modules.user.model.User;
import com.carbazaar.backend.modules.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CarService carService;

    @Autowired
    private KafkaMockService kafkaMockService;

    public Booking requestBooking(UUID carId, LocalDateTime date, String email) {
        User customer = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Customer not found"));

        Car car = carService.getCarById(carId);

        Booking booking = Booking.builder()
                .user(customer)
                .car(car)
                .bookingDate(date)
                .status(BookingStatus.PENDING)
                .build();

        booking = bookingRepository.save(booking);

        // Publish to Kafka topic
        String payload = String.format("{\"bookingId\":\"%s\", \"carId\":\"%s\", \"customerId\":\"%s\", \"sellerId\":\"%s\", \"action\":\"CREATED\", \"bookingDate\":\"%s\"}",
                booking.getId(), car.getId(), customer.getId(), car.getSeller().getId(), date.toString());
        kafkaMockService.send("booking-events", payload);

        return booking;
    }

    public Booking updateBookingStatus(UUID bookingId, BookingStatus status, String email) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalArgumentException("Booking not found"));

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        // Only the seller/dealer of the car OR an admin can approve/cancel the booking
        boolean isOwner = booking.getCar().getSeller().getId().equals(user.getId());
        boolean isAdmin = user.getRole() == com.carbazaar.backend.modules.user.model.Role.ADMIN;
        boolean isCustomer = booking.getUser().getId().equals(user.getId());

        if (status == BookingStatus.APPROVED && !isOwner && !isAdmin) {
            throw new IllegalStateException("Only the seller or admin can approve the booking request");
        }
        
        if (status == BookingStatus.CANCELLED && !isOwner && !isAdmin && !isCustomer) {
            throw new IllegalStateException("Unauthorized to cancel booking");
        }

        booking.setStatus(status);
        booking = bookingRepository.save(booking);

        // Publish to Kafka topic
        String payload = String.format("{\"bookingId\":\"%s\", \"carId\":\"%s\", \"customerId\":\"%s\", \"sellerId\":\"%s\", \"action\":\"%s\"}",
                booking.getId(), booking.getCar().getId(), booking.getUser().getId(), booking.getCar().getSeller().getId(), status.name());
        kafkaMockService.send("booking-events", payload);

        return booking;
    }

    public List<Booking> getCustomerBookings(String email) {
        User customer = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Customer not found"));
        return bookingRepository.findByUserId(customer.getId());
    }

    public List<Booking> getSellerBookings(String email) {
        User seller = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("Seller not found"));
        return bookingRepository.findBySellerId(seller.getId());
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }
}
