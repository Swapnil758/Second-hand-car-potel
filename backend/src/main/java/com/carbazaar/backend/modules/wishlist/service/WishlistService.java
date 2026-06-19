package com.carbazaar.backend.modules.wishlist.service;

import com.carbazaar.backend.modules.car.model.Car;
import com.carbazaar.backend.modules.car.service.CarService;
import com.carbazaar.backend.modules.user.model.User;
import com.carbazaar.backend.modules.user.repository.UserRepository;
import com.carbazaar.backend.modules.wishlist.model.Wishlist;
import com.carbazaar.backend.modules.wishlist.repository.WishlistRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class WishlistService {

    @Autowired
    private WishlistRepository wishlistRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CarService carService;

    public Wishlist addToWishlist(UUID carId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        
        Car car = carService.getCarById(carId);

        if (wishlistRepository.existsByUserIdAndCarId(user.getId(), carId)) {
            throw new IllegalArgumentException("Car is already in wishlist");
        }

        Wishlist wishlist = Wishlist.builder()
                .user(user)
                .car(car)
                .createdDate(LocalDateTime.now())
                .build();

        return wishlistRepository.save(wishlist);
    }

    public void removeFromWishlist(UUID carId, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        
        Wishlist wishlist = wishlistRepository.findByUserIdAndCarId(user.getId(), carId)
                .orElseThrow(() -> new IllegalArgumentException("Car is not in wishlist"));

        wishlistRepository.delete(wishlist);
    }

    public List<Wishlist> getMyWishlist(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
        return wishlistRepository.findByUserId(user.getId());
    }

    public List<Wishlist> getUserWishlist(UUID userId) {
        return wishlistRepository.findByUserId(userId);
    }
}
