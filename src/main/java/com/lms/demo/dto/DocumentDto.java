package com.lms.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DocumentDto {
    Long loanId;
    String docType;      // AADHAR, PAN, SALARY_SLIP, BANK_STATEMENT
    String filePath;
}