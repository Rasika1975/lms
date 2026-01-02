package com.lms.demo.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "users")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long userId;

    @Column(nullable = false)
    private String fullName;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String password;

    @Column(nullable = false, length = 15)
    private String phone;

    @Column(unique = true, length = 12)
    private String aadharNumber;

    @Column(unique = true, length = 10)
    private String panNumber;

    @Column(unique = true, length = 20)
    private String accountNumber;

    @Column(nullable = false)
    private String role; // CUSTOMER or ADMIN

    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    // Constructor to auto-set createdAt
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}