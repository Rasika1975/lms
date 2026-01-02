package com.lms.demo.repositories;

import com.lms.demo.models.LoanApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LoanApplicationRepository extends JpaRepository<LoanApplication, Long> {

    List<LoanApplication> findByUserId(Long userId);

    List<LoanApplication> findByStatus(String status);

    long countByStatus(String status);

    List<LoanApplication> findTop10ByOrderByApplicationDateDesc();
}