package com.carbazaar.backend.modules.wishlist.repository;

import com.carbazaar.backend.modules.wishlist.model.Wishlist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface WishlistRepository extends JpaRepository<Wishlist, UUID> {
    List<Wishlist> findByUserId(UUID userId);
    Optional<Wishlist> findByUserIdAndCarId(UUID userId, UUID carId);
    boolean existsByUserIdAndCarId(UUID userId, UUID carId);
}
