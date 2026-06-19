package com.carbazaar.backend.modules.car.service;

import com.carbazaar.backend.config.KafkaMockService;
import com.carbazaar.backend.config.RedisCacheService;
import com.carbazaar.backend.modules.car.model.Car;
import com.carbazaar.backend.modules.car.model.CarImage;
import com.carbazaar.backend.modules.car.model.CarStatus;
import com.carbazaar.backend.modules.car.repository.CarRepository;
import com.carbazaar.backend.modules.user.model.User;
import com.carbazaar.backend.modules.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class CarService {

    @Autowired
    private CarRepository carRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RedisCacheService redisCacheService;

    @Autowired
    private KafkaMockService kafkaMockService;

    public Car addCar(Car car, String sellerEmail) {
        User seller = userRepository.findByEmail(sellerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("Seller not found"));
        car.setSeller(seller);
        car.setCreatedDate(LocalDateTime.now());
        car.setStatus(CarStatus.PENDING_VERIFICATION); // Needs admin or auto verification

        if (car.getImages() != null) {
            for (CarImage img : car.getImages()) {
                img.setCar(car);
            }
        }

        Car savedCar = carRepository.save(car);

        // Publish event to Kafka
        kafkaMockService.send("car-listings", String.format("{\"carId\":\"%s\", \"sellerId\":\"%s\", \"brand\":\"%s\", \"model\":\"%s\", \"price\":%s}",
                savedCar.getId(), seller.getId(), savedCar.getBrand(), savedCar.getModel(), savedCar.getPrice()));

        return savedCar;
    }

    public Car getCarById(UUID id) {
        String cacheKey = "car::" + id.toString();
        
        // Try to read from Mock Redis Cache
        Optional<Car> cachedCar = redisCacheService.get(cacheKey, Car.class);
        if (cachedCar.isPresent()) {
            return cachedCar.get();
        }

        // Cache miss: read from DB
        Car car = carRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Car not found with id: " + id));

        // Put in Mock Redis Cache for 120 seconds
        redisCacheService.put(cacheKey, car, 120);

        return car;
    }

    public Car updateCar(UUID id, Car carDetails, String sellerEmail) {
        Car car = getCarById(id);
        
        if (!car.getSeller().getEmail().equals(sellerEmail)) {
            throw new IllegalStateException("Only the listing owner can update car details");
        }

        if (carDetails.getBrand() != null) car.setBrand(carDetails.getBrand());
        if (carDetails.getModel() != null) car.setModel(carDetails.getModel());
        if (carDetails.getVariant() != null) car.setVariant(carDetails.getVariant());
        if (carDetails.getYear() != null) car.setYear(carDetails.getYear());
        if (carDetails.getFuelType() != null) car.setFuelType(carDetails.getFuelType());
        if (carDetails.getTransmission() != null) car.setTransmission(carDetails.getTransmission());
        if (carDetails.getKmDriven() != null) car.setKmDriven(carDetails.getKmDriven());
        if (carDetails.getPrice() != null) car.setPrice(carDetails.getPrice());
        if (carDetails.getLocation() != null) car.setLocation(carDetails.getLocation());
        if (carDetails.getOwnerCount() != null) car.setOwnerCount(carDetails.getOwnerCount());
        if (carDetails.getInsuranceDetails() != null) car.setInsuranceDetails(carDetails.getInsuranceDetails());
        if (carDetails.getRcDetails() != null) car.setRcDetails(carDetails.getRcDetails());
        if (carDetails.getStatus() != null) car.setStatus(carDetails.getStatus());

        Car updatedCar = carRepository.save(car);

        // Evict from Redis Cache to maintain consistency
        redisCacheService.evict("car::" + id);
        
        // Publish to Kafka
        kafkaMockService.send("car-listings", String.format("{\"carId\":\"%s\", \"action\":\"UPDATED\", \"status\":\"%s\"}", id, updatedCar.getStatus()));

        return updatedCar;
    }

    public void deleteCar(UUID id, String sellerEmail) {
        Car car = getCarById(id);
        
        if (!car.getSeller().getEmail().equals(sellerEmail)) {
            // Also let admin delete
            User user = userRepository.findByEmail(sellerEmail)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found"));
            if (user.getRole() != com.carbazaar.backend.modules.user.model.Role.ADMIN) {
                throw new IllegalStateException("Only the owner or an admin can delete listings");
            }
        }

        carRepository.delete(car);

        // Evict from Redis Cache
        redisCacheService.evict("car::" + id);

        // Publish to Kafka
        kafkaMockService.send("car-listings", String.format("{\"carId\":\"%s\", \"action\":\"DELETED\"}", id));
    }

    public List<Car> getMyCars(String sellerEmail) {
        User seller = userRepository.findByEmail(sellerEmail)
                .orElseThrow(() -> new UsernameNotFoundException("Seller not found"));
        return carRepository.findBySellerId(seller.getId());
    }

    public List<Car> getAllCars() {
        return carRepository.findAll();
    }

    public Car approveCarListing(UUID id, CarStatus status) {
        Car car = carRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Car not found"));
        car.setStatus(status);
        
        Car updatedCar = carRepository.save(car);
        
        // Evict cache
        redisCacheService.evict("car::" + id);
        
        // Publish event
        kafkaMockService.send("car-approvals", String.format("{\"carId\":\"%s\", \"status\":\"%s\"}", id, status));
        
        return updatedCar;
    }
}
