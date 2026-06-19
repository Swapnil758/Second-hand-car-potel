package com.carbazaar.backend.modules.wishlist.controller;

import com.carbazaar.backend.modules.wishlist.model.Wishlist;
import com.carbazaar.backend.modules.wishlist.service.WishlistService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/wishlist")
@CrossOrigin(origins = "http://localhost:5173")
public class WishlistController {

    @Autowired
    private WishlistService wishlistService;

    @PostMapping("/add/{carId}")
    public ResponseEntity<Wishlist> addToWishlist(@PathVariable UUID carId, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(wishlistService.addToWishlist(carId, principal.getName()));
    }

    @DeleteMapping("/remove/{carId}")
    public ResponseEntity<Void> removeFromWishlist(@PathVariable UUID carId, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        wishlistService.removeFromWishlist(carId, principal.getName());
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/my")
    public ResponseEntity<List<Wishlist>> getMyWishlist(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(wishlistService.getMyWishlist(principal.getName()));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<Wishlist>> getUserWishlist(@PathVariable UUID userId) {
        return ResponseEntity.ok(wishlistService.getUserWishlist(userId));
    }
}
