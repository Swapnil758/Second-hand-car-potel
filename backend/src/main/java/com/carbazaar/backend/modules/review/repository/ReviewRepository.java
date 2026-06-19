package com.carbazaar.backend.modules.review.repository;

import com.carbazaar.backend.modules.review.model.Review;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ReviewRepository extends JpaRepository<Review, UUID> {
    List<Review> findByCarId(UUID carId);
}
