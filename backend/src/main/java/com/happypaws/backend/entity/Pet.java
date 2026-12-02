package com.happypaws.backend.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "pets")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Pet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_id", nullable = false)
    private User owner;

    @Column(nullable = false, length = 60)
    private String name;

    @Column(nullable = false, length = 30)
    private String species;     // Dog, Cat, Bird...

    @Column(length = 60)
    private String breed;

    private LocalDate birthDate;

    private Double weightKg;

    @Column(length = 10)
    private String gender;

    @Builder.Default
    private boolean vaccinated = false;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
