package com.lms.demo.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
public class DashboardStatsDto {
    long totalLoans;
    long pendingLoans;
    long approvedLoans;
    long rejectedLoans;
}