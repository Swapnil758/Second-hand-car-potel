package com.carbazaar.backend.modules.search;

import com.carbazaar.backend.modules.car.model.Car;
import com.carbazaar.backend.modules.car.model.CarStatus;
import com.carbazaar.backend.modules.car.model.FuelType;
import com.carbazaar.backend.modules.car.model.Transmission;
import org.springframework.data.jpa.domain.Specification;

import java.util.Locale;

public class CarSpecification {

    public static Specification<Car> hasBrand(String brand) {
        return (root, query, cb) -> brand == null || brand.isBlank() ?
                cb.conjunction() : cb.like(cb.lower(root.get("brand")), "%" + brand.toLowerCase(Locale.ROOT) + "%");
    }

    public static Specification<Car> hasModel(String model) {
        return (root, query, cb) -> model == null || model.isBlank() ?
                cb.conjunction() : cb.like(cb.lower(root.get("model")), "%" + model.toLowerCase(Locale.ROOT) + "%");
    }

    public static Specification<Car> hasLocation(String location) {
        return (root, query, cb) -> location == null || location.isBlank() ?
                cb.conjunction() : cb.like(cb.lower(root.get("location")), "%" + location.toLowerCase(Locale.ROOT) + "%");
    }

    public static Specification<Car> hasFuelType(String fuelType) {
        return (root, query, cb) -> {
            if (fuelType == null || fuelType.isBlank()) {
                return cb.conjunction();
            }
            try {
                FuelType fuel = FuelType.valueOf(fuelType.toUpperCase(Locale.ROOT));
                return cb.equal(root.get("fuelType"), fuel);
            } catch (IllegalArgumentException e) {
                return cb.conjunction();
            }
        };
    }

    public static Specification<Car> hasTransmission(String transmission) {
        return (root, query, cb) -> {
            if (transmission == null || transmission.isBlank()) {
                return cb.conjunction();
            }
            try {
                Transmission trans = Transmission.valueOf(transmission.toUpperCase(Locale.ROOT));
                return cb.equal(root.get("transmission"), trans);
            } catch (IllegalArgumentException e) {
                return cb.conjunction();
            }
        };
    }

    public static Specification<Car> isAvailable() {
        return (root, query, cb) -> cb.equal(root.get("status"), CarStatus.AVAILABLE);
    }

    public static Specification<Car> priceBetween(Double minPrice, Double maxPrice) {
        return (root, query, cb) -> {
            if (minPrice != null && maxPrice != null) {
                return cb.between(root.get("price"), minPrice, maxPrice);
            } else if (minPrice != null) {
                return cb.ge(root.get("price"), minPrice);
            } else if (maxPrice != null) {
                return cb.le(root.get("price"), maxPrice);
            } else {
                return cb.conjunction();
            }
        };
    }

    public static Specification<Car> yearBetween(Integer minYear, Integer maxYear) {
        return (root, query, cb) -> {
            if (minYear != null && maxYear != null) {
                return cb.between(root.get("year"), minYear, maxYear);
            } else if (minYear != null) {
                return cb.ge(root.get("year"), minYear);
            } else if (maxYear != null) {
                return cb.le(root.get("year"), maxYear);
            } else {
                return cb.conjunction();
            }
        };
    }

    public static Specification<Car> kmDrivenLessThan(Integer maxKm) {
        return (root, query, cb) -> maxKm == null ?
                cb.conjunction() : cb.le(root.get("kmDriven"), maxKm);
    }
}
