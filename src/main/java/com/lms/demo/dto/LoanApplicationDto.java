package com.lms.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class LoanApplicationDto {
    Long userId;
    String loanType;        // PERSONAL, HOME, CAR, EDUCATION
    BigDecimal loanAmount;
    BigDecimal interestRate;
    Integer tenureMonths;
}