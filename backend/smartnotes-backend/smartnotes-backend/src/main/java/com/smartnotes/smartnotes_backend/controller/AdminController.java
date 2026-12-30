package com.smartnotes.smartnotes_backend.controller;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartnotes.smartnotes_backend.entity.User;
import com.smartnotes.smartnotes_backend.service.UserService;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserService userService;

    public AdminController(UserService userService) {
        this.userService = userService;
    }

    // Get all registered users (without passwords)
    @GetMapping("/users")
    public List<Map<String, Object>> getAllUsers() {

        return userService.getAllUsers()
                .stream()
                .map(user -> Map.<String, Object>of(
                        "id", user.getId(),
                        "name", user.getName(),
                        "email", user.getEmail(),
                        "role", user.getRole()
                ))
                .collect(Collectors.toList());
    }

    // Get admin dashboard statistics
    @GetMapping("/stats")
    public Map<String, Long> getStats() {

        return Map.of(
                "totalUsers", userService.getTotalUsers()
        );
    }
}