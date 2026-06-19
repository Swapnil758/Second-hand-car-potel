package com.carbazaar.backend.modules.booking.repository;

import com.carbazaar.backend.modules.booking.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface BookingRepository extends JpaRepository<Booking, UUID> {
    List<Booking> findByUserId(UUID userId);
    
    @Query("SELECT b FROM Booking b WHERE b.car.seller.id = :sellerId")
    List<Booking> findBySellerId(@Param("sellerId") UUID sellerId);
}
