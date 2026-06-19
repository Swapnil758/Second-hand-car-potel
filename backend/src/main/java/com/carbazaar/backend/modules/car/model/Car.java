package com.carbazaar.backend.modules.car.model;

import com.carbazaar.backend.modules.user.model.User;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "cars")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Car {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "car_id")
    private UUID id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "seller_id", nullable = false)
    private User seller;

    @Column(nullable = false)
    private String brand;

    @Column(nullable = false)
    private String model;

    @Column(nullable = false)
    private String variant;

    @Column(name = "manufacturing_year", nullable = false)
    private Integer year;

    @Enumerated(EnumType.STRING)
    @Column(name = "fuel_type", nullable = false)
    private FuelType fuelType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Transmission transmission;

    @Column(name = "km_driven", nullable = false)
    private Integer kmDriven;

    @Column(nullable = false)
    private Double price;

    @Column(nullable = false)
    private String location;

    @Column(name = "owner_count", nullable = false)
    private Integer ownerCount;

    @Column(name = "insurance_details")
    private String insuranceDetails;

    @Column(name = "rc_details")
    private String rcDetails;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CarStatus status;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdDate;

    @OneToMany(mappedBy = "car", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    @Builder.Default
    private List<CarImage> images = new ArrayList<>();

    public void addImage(CarImage image) {
        images.add(image);
        image.setCar(this);
    }
}
