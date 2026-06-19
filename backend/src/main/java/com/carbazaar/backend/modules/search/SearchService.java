package com.carbazaar.backend.modules.search;

import com.carbazaar.backend.config.RedisCacheService;
import com.carbazaar.backend.modules.car.model.Car;
import com.carbazaar.backend.modules.car.repository.CarRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class SearchService {

    @Autowired
    private CarRepository carRepository;

    @Autowired
    private RedisCacheService redisCacheService;

    @SuppressWarnings("unchecked")
    public List<Car> searchCars(String brand, String model, String location, String fuelType,
                                String transmission, Double minPrice, Double maxPrice,
                                Integer minYear, Integer maxYear, Integer maxKm) {
        
        // Build a unique cache key based on query parameters
        String cacheKey = String.format("search::brand=%s&model=%s&location=%s&fuel=%s&trans=%s&price=%s-%s&year=%s-%s&km=%s",
                brand, model, location, fuelType, transmission, minPrice, maxPrice, minYear, maxYear, maxKm)
                .toLowerCase();

        // Check cache first
        Optional<List> cachedResults = redisCacheService.get(cacheKey, List.class);
        if (cachedResults.isPresent()) {
            return (List<Car>) cachedResults.get();
        }

        // Cache miss: build specification query
        Specification<Car> spec = Specification.where(CarSpecification.isAvailable())
                .and(CarSpecification.hasBrand(brand))
                .and(CarSpecification.hasModel(model))
                .and(CarSpecification.hasLocation(location))
                .and(CarSpecification.hasFuelType(fuelType))
                .and(CarSpecification.hasTransmission(transmission))
                .and(CarSpecification.priceBetween(minPrice, maxPrice))
                .and(CarSpecification.yearBetween(minYear, maxYear))
                .and(CarSpecification.kmDrivenLessThan(maxKm));

        List<Car> results = carRepository.findAll(spec);

        // Save search results in Cache for 60 seconds (short-lived search index cache)
        redisCacheService.put(cacheKey, results, 60);

        return results;
    }
}
