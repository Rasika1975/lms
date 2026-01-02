package com.lms.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class EMIDto {
    Long loanId;
    Integer emiNumber;
    LocalDate dueDate;
    BigDecimal emiAmount;
    BigDecimal principalAmount;
    BigDecimal interestAmount;
    String status;
}