package com.carbazaar.backend.modules.admin;

import com.carbazaar.backend.modules.car.model.Car;
import com.carbazaar.backend.modules.car.model.CarStatus;
import com.carbazaar.backend.modules.car.service.CarService;
import com.carbazaar.backend.modules.payment.model.Payment;
import com.carbazaar.backend.modules.payment.service.PaymentService;
import com.carbazaar.backend.modules.user.model.User;
import com.carbazaar.backend.modules.user.model.UserStatus;
import com.carbazaar.backend.modules.user.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:5173")
@PreAuthorize("hasRole('ADMIN')")
public class AdminController {

    @Autowired
    private UserService userService;

    @Autowired
    private CarService carService;

    @Autowired
    private PaymentService paymentService;

    @GetMapping("/reports")
    public ResponseEntity<Map<String, Object>> getAdminReports() {
        Map<String, Object> reports = new HashMap<>();

        List<User> users = userService.getAllUsers();
        List<Car> cars = carService.getAllCars();
        List<Payment> payments = paymentService.getAllPayments();

        reports.put("totalUsers", users.size());
        reports.put("totalCars", cars.size());
        reports.put("totalSales", payments.size());

        double totalRevenue = payments.stream()
                .mapToDouble(Payment::getAmount)
                .sum();
        reports.put("revenue", totalRevenue);

        // Grouping cars by status
        long availableCount = cars.stream().filter(c -> c.getStatus() == CarStatus.AVAILABLE).count();
        long pendingCount = cars.stream().filter(c -> c.getStatus() == CarStatus.PENDING_VERIFICATION).count();
        long soldCount = cars.stream().filter(c -> c.getStatus() == CarStatus.SOLD).count();

        reports.put("carsAvailable", availableCount);
        reports.put("carsPending", pendingCount);
        reports.put("carsSold", soldCount);

        return ResponseEntity.ok(reports);
    }

    @GetMapping("/users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    @PutMapping("/users/{id}/status")
    public ResponseEntity<User> updateUserStatus(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body) {
        UserStatus status = UserStatus.valueOf(body.get("status").toUpperCase());
        return ResponseEntity.ok(userService.updateStatus(id, status));
    }

    @DeleteMapping("/users/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable UUID id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/cars")
    public ResponseEntity<List<Car>> getAllCars() {
        return ResponseEntity.ok(carService.getAllCars());
    }

    @PutMapping("/cars/{id}/status")
    public ResponseEntity<Car> updateCarStatus(
            @PathVariable UUID id,
            @RequestBody Map<String, String> body) {
        CarStatus status = CarStatus.valueOf(body.get("status").toUpperCase());
        return ResponseEntity.ok(carService.approveCarListing(id, status));
    }
}
