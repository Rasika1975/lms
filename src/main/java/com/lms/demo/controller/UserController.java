package com.lms.demo.controller;

import com.lms.demo.dto.LoginDto;
import com.lms.demo.models.User;
import com.lms.demo.repositories.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@CrossOrigin(origins = "*")
public class UserController {

    @Autowired
    UserRepository userRepo;

    // ✅ Register User
    @PostMapping("/register")
    public String register(@RequestBody User user) {

        // Check: Email already exists?
        if (userRepo.existsByEmail(user.getEmail())) {
            return "Email already registered!";
        }

        // Check: Aadhar already exists?
        if (userRepo.existsByAadharNumber(user.getAadharNumber())) {
            return "Aadhar number already registered!";
        }

        // Check: PAN already exists?
        if (userRepo.existsByPanNumber(user.getPanNumber())) {
            return "PAN number already registered!";
        }

        // Check: Account number already exists?
        if (userRepo.existsByAccountNumber(user.getAccountNumber())) {
            return "Account number already registered!";
        }

        // Set default role if not provided
        if (user.getRole() == null || user.getRole().isEmpty()) {
            user.setRole("CUSTOMER");
        }

        userRepo.save(user);
        return "Signup Successful";
    }

    @PostMapping("/admin/register")
    public String adminRegister(@RequestBody User user) {

        // ✅ Debug print
        System.out.println("Admin registration attempt");
        System.out.println("Email: " + user.getEmail());
        System.out.println("Role received: " + user.getRole());

        // Check: Email already exists?
        if (userRepo.existsByEmail(user.getEmail())) {
            return "Email already registered!";
        }

        // Check: Aadhar already exists?
        if (userRepo.existsByAadharNumber(user.getAadharNumber())) {
            return "Aadhar number already registered!";
        }

        // Check: PAN already exists?
        if (userRepo.existsByPanNumber(user.getPanNumber())) {
            return "PAN number already registered!";
        }

        // Check: Account number already exists?
        if (userRepo.existsByAccountNumber(user.getAccountNumber())) {
            return "Account number already registered!";
        }

        // ✅ Force set role as ADMIN (override whatever came from frontend)
        user.setRole("ADMIN");

        System.out.println("Saving user with role: " + user.getRole());

        userRepo.save(user);

        System.out.println("Admin registration successful");

        return "Admin Signup Successful";
    }

    // ✅ Login User
    @PostMapping("/login")
    public String login(@RequestBody LoginDto loginDto) {

        User user = userRepo.findByEmail(loginDto.getEmail());

        if (user == null) {
            return "User Not Found";
        }

        if (!loginDto.getPassword().equals(user.getPassword())) {
            return "Password Incorrect";
        }

        if (!loginDto.getRole().equalsIgnoreCase(user.getRole())) {
            return "Role Incorrect";
        }

        return String.valueOf(user.getUserId());
    }

    // ✅ Get User Details
    @GetMapping("/get-user/{id}")
    public User getUserDetails(@PathVariable Long id) {
        return userRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    // ✅ Update User Profile
    @PostMapping("/update-profile")
    public String updateProfile(@RequestBody User updatedUser) {

        User user = userRepo.findById(updatedUser.getUserId())
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Update allowed fields
        if (updatedUser.getFullName() != null) {
            user.setFullName(updatedUser.getFullName());
        }

        if (updatedUser.getPhone() != null) {
            user.setPhone(updatedUser.getPhone());
        }

        if (updatedUser.getPassword() != null) {
            user.setPassword(updatedUser.getPassword());
        }

        userRepo.save(user);
        return "Profile Updated Successfully";
    }
}