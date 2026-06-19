package com.carbazaar.backend.modules.review.controller;

import com.carbazaar.backend.modules.review.model.Review;
import com.carbazaar.backend.modules.review.service.ReviewService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/reviews")
@CrossOrigin(origins = "http://localhost:5173")
public class ReviewController {

    @Autowired
    private ReviewService reviewService;

    @PostMapping("/car/{carId}")
    public ResponseEntity<Review> addReview(
            @PathVariable UUID carId,
            @RequestBody Map<String, Object> body,
            Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        Integer rating = Integer.valueOf(body.get("rating").toString());
        String comment = (String) body.get("comment");
        return ResponseEntity.ok(reviewService.addReview(carId, rating, comment, principal.getName()));
    }

    @GetMapping("/car/{carId}")
    public ResponseEntity<List<Review>> getReviewsForCar(@PathVariable UUID carId) {
        return ResponseEntity.ok(reviewService.getReviewsForCar(carId));
    }
}
