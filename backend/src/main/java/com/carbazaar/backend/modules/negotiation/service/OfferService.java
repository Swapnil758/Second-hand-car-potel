package com.carbazaar.backend.modules.negotiation.service;

import com.carbazaar.backend.config.KafkaMockService;
import com.carbazaar.backend.modules.car.model.Car;
import com.carbazaar.backend.modules.car.service.CarService;
import com.carbazaar.backend.modules.negotiation.model.Offer;
import com.carbazaar.backend.modules.negotiation.model.OfferStatus;
import com.carbazaar.backend.modules.negotiation.repository.OfferRepository;
import com.carbazaar.backend.modules.user.model.User;
import com.carbazaar.backend.modules.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
public class OfferService {

    @Autowired
    private OfferRepository offerRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CarService carService;

    @Autowired
    private KafkaMockService kafkaMockService;

    public Offer makeOffer(UUID carId, Double amount, String buyerEmail) {
        User buyer = userRepository.findByEmail(buyerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("Buyer not found"));

        Car car = carService.getCarById(carId);

        if (car.getSeller().getId().equals(buyer.getId())) {
            throw new IllegalArgumentException("Seller cannot make an offer on their own car");
        }

        Offer offer = Offer.builder()
                .car(car)
                .buyer(buyer)
                .offerAmount(amount)
                .status(OfferStatus.PENDING)
                .createdDate(LocalDateTime.now())
                .build();

        offer = offerRepository.save(offer);

        // Publish to Kafka topic
        String payload = String.format("{\"offerId\":\"%s\", \"carId\":\"%s\", \"buyerId\":\"%s\", \"sellerId\":\"%s\", \"offerAmount\":%s, \"action\":\"CREATED\"}",
                offer.getId(), car.getId(), buyer.getId(), car.getSeller().getId(), amount);
        kafkaMockService.send("negotiation-events", payload);

        return offer;
    }

    public Offer respondToOffer(UUID offerId, OfferStatus status, String sellerEmail) {
        Offer offer = offerRepository.findById(offerId)
                .orElseThrow(() -> new IllegalArgumentException("Offer not found"));

        User seller = userRepository.findByEmail(sellerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("Seller not found"));

        if (!offer.getCar().getSeller().getId().equals(seller.getId())) {
            throw new IllegalStateException("Only the seller of the car can respond to this offer");
        }

        offer.setStatus(status);
        offer = offerRepository.save(offer);

        // Publish to Kafka topic
        String payload = String.format("{\"offerId\":\"%s\", \"carId\":\"%s\", \"buyerId\":\"%s\", \"sellerId\":\"%s\", \"offerAmount\":%s, \"action\":\"%s\"}",
                offer.getId(), offer.getCar().getId(), offer.getBuyer().getId(), seller.getId(), offer.getOfferAmount(), status.name());
        kafkaMockService.send("negotiation-events", payload);

        return offer;
    }

    public List<Offer> getOffersSent(String buyerEmail) {
        User buyer = userRepository.findByEmail(buyerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("Buyer not found"));
        return offerRepository.findByBuyerId(buyer.getId());
    }

    public List<Offer> getOffersReceived(String sellerEmail) {
        User seller = userRepository.findByEmail(sellerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("Seller not found"));
        return offerRepository.findBySellerId(seller.getId());
    }
}
