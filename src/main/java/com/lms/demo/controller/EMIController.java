package com.lms.demo.controller;

import com.lms.demo.models.EMISchedule;
import com.lms.demo.repositories.EMIScheduleRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;

@RestController
@CrossOrigin(origins = "*")
public class EMIController {

    @Autowired
    EMIScheduleRepository emiRepo;

    // ✅ Pay EMI
    @PostMapping("/pay-emi/{emiId}")
    public String payEMI(@PathVariable Long emiId) {

        EMISchedule emi = emiRepo.findById(emiId)
                .orElseThrow(() -> new RuntimeException("EMI not found"));

        if (emi.getStatus().equals("PAID")) {
            return "EMI already paid!";
        }

        emi.setStatus("PAID");
        emi.setPaymentDate(LocalDateTime.now());
        emiRepo.save(emi);

        return "EMI Paid Successfully";
    }

    // ✅ Mark EMI as Overdue (Admin)
    @PostMapping("/admin/mark-overdue/{emiId}")
    public String markOverdue(@PathVariable Long emiId) {

        EMISchedule emi = emiRepo.findById(emiId)
                .orElseThrow(() -> new RuntimeException("EMI not found"));

        if (emi.getStatus().equals("PAID")) {
            return "EMI is already paid";
        }

        emi.setStatus("OVERDUE");
        emiRepo.save(emi);

        return "EMI marked as Overdue";
    }
}