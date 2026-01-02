package com.lms.demo.controller;

import com.lms.demo.dto.DashboardStatsDto;
import com.lms.demo.models.EMISchedule;
import com.lms.demo.models.LoanApplication;
import com.lms.demo.repositories.EMIScheduleRepository;
import com.lms.demo.repositories.LoanApplicationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class AdminLoanController {

    @Autowired
    LoanApplicationRepository loanRepo;

    @Autowired
    EMIScheduleRepository emiRepo;

    // ✅ Get All Loans (Admin)
    @GetMapping("/admin/all-loans")
    public List<LoanApplication> getAllLoans() {
        return loanRepo.findAll();
    }

    // ✅ Get Pending Loans
    @GetMapping("/admin/pending-loans")
    public List<LoanApplication> getPendingLoans() {
        return loanRepo.findByStatus("PENDING");
    }

    // ✅ Get Approved Loans
    @GetMapping("/admin/approved-loans")
    public List<LoanApplication> getApprovedLoans() {
        return loanRepo.findByStatus("APPROVED");
    }

    // ✅ Get Rejected Loans
    @GetMapping("/admin/rejected-loans")
    public List<LoanApplication> getRejectedLoans() {
        return loanRepo.findByStatus("REJECTED");
    }

    // ✅ Approve Loan
    @PostMapping("/admin/approve/{loanId}")
    public String approveLoan(@PathVariable Long loanId) {

        LoanApplication loan = loanRepo.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));

        if (!loan.getStatus().equals("PENDING")) {
            return "Loan is already " + loan.getStatus();
        }

        loan.setStatus("APPROVED");
        loan.setApprovedDate(LocalDateTime.now());
        loanRepo.save(loan);

        // EMI Schedule Generate karo
        generateEMISchedule(loan);

        return "Loan Approved Successfully";
    }

    // ✅ Reject Loan
    @PostMapping("/admin/reject/{loanId}")
    public String rejectLoan(@PathVariable Long loanId, @RequestBody Map<String, String> body) {

        LoanApplication loan = loanRepo.findById(loanId)
                .orElseThrow(() -> new RuntimeException("Loan not found"));

        if (!loan.getStatus().equals("PENDING")) {
            return "Loan is already " + loan.getStatus();
        }

        String remarks = body.get("remarks");
        loan.setStatus("REJECTED");
        loan.setRemarks(remarks);
        loanRepo.save(loan);

        return "Loan Rejected";
    }

    // ✅ Generate EMI Schedule
    private void generateEMISchedule(LoanApplication loan) {

        BigDecimal principal = loan.getLoanAmount();
        BigDecimal monthlyRate = loan.getInterestRate().divide(BigDecimal.valueOf(1200), 10, RoundingMode.HALF_UP);
        BigDecimal emi = loan.getMonthlyEmi();
        BigDecimal balance = principal;

        LocalDate dueDate = LocalDate.now().plusMonths(1);

        for (int i = 1; i <= loan.getTenureMonths(); i++) {

            BigDecimal interestAmount = balance.multiply(monthlyRate).setScale(2, RoundingMode.HALF_UP);
            BigDecimal principalAmount = emi.subtract(interestAmount);

            // Last EMI adjustment
            if (i == loan.getTenureMonths()) {
                principalAmount = balance;
                emi = principalAmount.add(interestAmount);
            }

            balance = balance.subtract(principalAmount);

            EMISchedule emiSchedule = new EMISchedule();
            emiSchedule.setLoanId(loan.getLoanId());
            emiSchedule.setEmiNumber(i);
            emiSchedule.setDueDate(dueDate);
            emiSchedule.setEmiAmount(emi);
            emiSchedule.setPrincipalAmount(principalAmount);
            emiSchedule.setInterestAmount(interestAmount);
            emiSchedule.setStatus("PENDING");

            emiRepo.save(emiSchedule);

            dueDate = dueDate.plusMonths(1);
        }
    }

    // ✅ Dashboard Stats
    @GetMapping("/admin/dashboard-stats")
    public DashboardStatsDto getDashboardStats() {

        DashboardStatsDto stats = new DashboardStatsDto();
        stats.setTotalLoans(loanRepo.count());
        stats.setPendingLoans(loanRepo.countByStatus("PENDING"));
        stats.setApprovedLoans(loanRepo.countByStatus("APPROVED"));
        stats.setRejectedLoans(loanRepo.countByStatus("REJECTED"));

        return stats;
    }

    // ✅ Recent Applications
    @GetMapping("/admin/recent-loans")
    public List<LoanApplication> getRecentLoans() {
        return loanRepo.findTop10ByOrderByApplicationDateDesc();
    }
}