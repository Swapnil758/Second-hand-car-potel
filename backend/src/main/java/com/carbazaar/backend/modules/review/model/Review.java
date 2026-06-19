package com.carbazaar.backend.modules.review.model;

import com.carbazaar.backend.modules.car.model.Car;
import com.carbazaar.backend.modules.user.model.User;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "reviews")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Review {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @Column(name = "review_id")
    private UUID id;

    @ManyToOne(optional = false)
    @JoinColumn(name = "reviewer_id", nullable = false)
    private User reviewer;

    @ManyToOne(optional = false)
    @JoinColumn(name = "car_id", nullable = false)
    @JsonIgnore
    private Car car;

    @Column(nullable = false)
    private Integer rating; // 1-5 stars

    @Column(nullable = false, length = 1000)
    private String comment;

    @Column(name = "created_date", nullable = false)
    private LocalDateTime createdDate;
}
