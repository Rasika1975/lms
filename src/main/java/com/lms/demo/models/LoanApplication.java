package com.lms.demo.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "loan_applications")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class LoanApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long loanId;

    @Column(nullable = false)
    private Long userId; // Foreign key reference to User

    @Column(nullable = false, length = 20)
    private String loanType; // PERSONAL, HOME, CAR, EDUCATION

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal loanAmount;

    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal interestRate;

    @Column(nullable = false)
    private Integer tenureMonths;

    @Column(precision = 10, scale = 2)
    private BigDecimal monthlyEmi;

    @Column(nullable = false, length = 20)
    private String status; // PENDING, APPROVED, REJECTED, DISBURSED

    @Column(nullable = false, updatable = false)
    private LocalDateTime applicationDate;

    private LocalDateTime approvedDate;

    @Column(columnDefinition = "TEXT")
    private String remarks; // Admin comments

    @PrePersist
    protected void onCreate() {
        applicationDate = LocalDateTime.now();
        status = "PENDING";
    }
}