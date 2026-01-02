package com.lms.demo.controller;

import com.lms.demo.dto.LoanApplicationDto;
import com.lms.demo.models.EMISchedule;
import com.lms.demo.models.LoanApplication;
import com.lms.demo.repositories.EMIScheduleRepository;
import com.lms.demo.repositories.LoanApplicationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;

@RestController
@CrossOrigin(origins = "*")
public class LoanController {

    @Autowired
    LoanApplicationRepository loanRepo;

    @Autowired
    EMIScheduleRepository emiRepo;

    // ✅ Apply for Loan
    @PostMapping("/apply-loan")
    public String applyLoan(@RequestBody LoanApplicationDto dto) {

        // EMI Calculate karo
        BigDecimal emi = calculateEMI(
                dto.getLoanAmount(),
                dto.getInterestRate(),
                dto.getTenureMonths()
        );

        // Loan Application banao
        LoanApplication loan = new LoanApplication();
        loan.setUserId(dto.getUserId());
        loan.setLoanType(dto.getLoanType());
        loan.setLoanAmount(dto.getLoanAmount());
        loan.setInterestRate(dto.getInterestRate());
        loan.setTenureMonths(dto.getTenureMonths());
        loan.setMonthlyEmi(emi);
        loan.setStatus("PENDING");

        loanRepo.save(loan);
        return "Loan Application Submitted Successfully";
    }

    // ✅ EMI Calculation
    private BigDecimal calculateEMI(BigDecimal principal, BigDecimal annualRate, Integer months) {
        // Formula: EMI = [P x R x (1+R)^N] / [(1+R)^N - 1]
        BigDecimal monthlyRate = annualRate.divide(BigDecimal.valueOf(1200), 10, RoundingMode.HALF_UP);
        BigDecimal onePlusR = BigDecimal.ONE.add(monthlyRate);
        BigDecimal power = onePlusR.pow(months);

        BigDecimal numerator = principal.multiply(monthlyRate).multiply(power);
        BigDecimal denominator = power.subtract(BigDecimal.ONE);

        return numerator.divide(denominator, 2, RoundingMode.HALF_UP);
    }

    // ✅ Get User's All Loans
    @GetMapping("/my-loans/{userId}")
    public List<LoanApplication> getMyLoans(@PathVariable Long userId) {
        return loanRepo.findByUserId(userId);
    }

    // ✅ Get Single Loan Details
    @GetMapping("/loan-details/{loanId}")
    public LoanApplication getLoanDetails(@PathVariable Long loanId) {
        return loanRepo.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));
    }

    // ✅ Get EMI Schedule
    @GetMapping("/emi-schedule/{loanId}")
    public List<EMISchedule> getEMISchedule(@PathVariable Long loanId) {
        return emiRepo.findByLoanId(loanId);
    }

    // ✅ Get Pending EMIs
    @GetMapping("/pending-emis/{loanId}")
    public List<EMISchedule> getPendingEMIs(@PathVariable Long loanId) {
        return emiRepo.findByLoanIdAndStatus(loanId, "PENDING");
    }
}