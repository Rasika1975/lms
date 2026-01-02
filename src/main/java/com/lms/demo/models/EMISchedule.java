package com.lms.demo.models;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "emi_schedule")
@Data
@AllArgsConstructor
@NoArgsConstructor
public class EMISchedule {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long emiId;

    @Column(nullable = false)
    private Long loanId; // Foreign key reference to LoanApplication

    @Column(nullable = false)
    private Integer emiNumber; // 1, 2, 3... (EMI installment number)

    @Column(nullable = false)
    private LocalDate dueDate;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal emiAmount;

    @Column(precision = 10, scale = 2)
    private BigDecimal principalAmount;

    @Column(precision = 10, scale = 2)
    private BigDecimal interestAmount;

    @Column(nullable = false, length = 20)
    private String status; // PENDING, PAID, OVERDUE

    private LocalDateTime paymentDate;

    @PrePersist
    protected void onCreate() {
        status = "PENDING";
    }
}