package com.carbazaar.backend.modules.search;

import com.carbazaar.backend.modules.car.model.Car;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/cars/search")
@CrossOrigin(origins = "http://localhost:5173")
public class SearchController {

    @Autowired
    private SearchService searchService;

    @GetMapping
    public ResponseEntity<List<Car>> searchCars(
            @RequestParam(required = false) String brand,
            @RequestParam(required = false) String model,
            @RequestParam(required = false) String location,
            @RequestParam(required = false) String fuel,
            @RequestParam(required = false) String transmission,
            @RequestParam(required = false) Double minPrice,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Integer minYear,
            @RequestParam(required = false) Integer maxYear,
            @RequestParam(required = false) Integer maxKm) {
        
        List<Car> cars = searchService.searchCars(brand, model, location, fuel, transmission,
                minPrice, maxPrice, minYear, maxYear, maxKm);
        return ResponseEntity.ok(cars);
    }
}
