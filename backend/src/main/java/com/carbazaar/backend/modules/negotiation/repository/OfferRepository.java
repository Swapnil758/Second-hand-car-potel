package com.carbazaar.backend.modules.negotiation.repository;

import com.carbazaar.backend.modules.negotiation.model.Offer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface OfferRepository extends JpaRepository<Offer, UUID> {
    List<Offer> findByBuyerId(UUID buyerId);

    @Query("SELECT o FROM Offer o WHERE o.car.seller.id = :sellerId")
    List<Offer> findBySellerId(@Param("sellerId") UUID sellerId);
}
