package com.lms.demo.repositories;

import com.lms.demo.models.EMISchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EMIScheduleRepository extends JpaRepository<EMISchedule, Long> {

    List<EMISchedule> findByLoanId(Long loanId);

    List<EMISchedule> findByLoanIdAndStatus(Long loanId, String status);
}