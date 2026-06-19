package com.carbazaar.backend.modules.negotiation.controller;

import com.carbazaar.backend.modules.negotiation.model.Offer;
import com.carbazaar.backend.modules.negotiation.model.OfferStatus;
import com.carbazaar.backend.modules.negotiation.service.OfferService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/offers")
@CrossOrigin(origins = "http://localhost:5173")
public class OfferController {

    @Autowired
    private OfferService offerService;

    @PostMapping("/make")
    public ResponseEntity<Offer> makeOffer(@RequestBody Map<String, Object> body, Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        UUID carId = UUID.fromString((String) body.get("carId"));
        Double amount = Double.valueOf(body.get("amount").toString());
        return ResponseEntity.ok(offerService.makeOffer(carId, amount, principal.getName()));
    }

    @PutMapping("/{id}/respond")
    public ResponseEntity<Offer> respondToOffer(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body,
            Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        OfferStatus status = OfferStatus.valueOf(body.get("status").toUpperCase());
        return ResponseEntity.ok(offerService.respondToOffer(id, status, principal.getName()));
    }

    @GetMapping("/sent")
    public ResponseEntity<List<Offer>> getOffersSent(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(offerService.getOffersSent(principal.getName()));
    }

    @GetMapping("/received")
    public ResponseEntity<List<Offer>> getOffersReceived(Principal principal) {
        if (principal == null) {
            return ResponseEntity.status(401).build();
        }
        return ResponseEntity.ok(offerService.getOffersReceived(principal.getName()));
    }
}
