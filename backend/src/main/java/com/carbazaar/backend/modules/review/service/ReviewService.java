package com.carbazaar.backend.modules.review.service;

import com.carbazaar.backend.modules.car.model.Car;
import com.carbazaar.backend.modules.car.service.CarService;
import com.carbazaar.backend.modules.review.model.Review;
import com.carbazaar.backend.modules.review.repository.ReviewRepository;
import com.carbazaar.backend.modules.user.model.User;
import com.carbazaar.backend.modules.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class ReviewService {

    @Autowired
    private ReviewRepository reviewRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CarService carService;

    public Review addReview(UUID carId, Integer rating, String comment, String reviewerEmail) {
        User reviewer = userRepository.findByEmail(reviewerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("Reviewer not found"));

        Car car = carService.getCarById(carId);

        Review review = Review.builder()
                .reviewer(reviewer)
                .car(car)
                .rating(rating)
                .comment(comment)
                .createdDate(LocalDateTime.now())
                .build();

        return reviewRepository.save(review);
    }

    public List<Review> getReviewsForCar(UUID carId) {
        return reviewRepository.findByCarId(carId);
    }
}
