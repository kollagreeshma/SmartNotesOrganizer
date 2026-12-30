
package com.smartnotes.smartnotes_backend.controller;

import java.util.HashMap;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.smartnotes.smartnotes_backend.entity.User;
import com.smartnotes.smartnotes_backend.service.UserService;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://smart-notes-organizer.netlify.app"
})
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    // User Registration API
    @PostMapping("/register")
    public ResponseEntity<?> registerUser(@RequestBody User user) {
        try {
            User savedUser = userService.registerUser(user);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Registration successful");
            response.put("id", savedUser.getId());
            response.put("name", savedUser.getName());
            response.put("email", savedUser.getEmail());

            return ResponseEntity.status(HttpStatus.CREATED).body(response);

        } catch (RuntimeException exception) {
            Map<String, Object> response = new HashMap<>();
            response.put("message", exception.getMessage());

            return ResponseEntity.status(HttpStatus.CONFLICT).body(response);
        }
    }

    // User Login API
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(
            @RequestBody Map<String, String> loginData) {

        try {
            String email = loginData.get("email");
            String password = loginData.get("password");

            if (email == null || email.isBlank()
                    || password == null || password.isBlank()) {

                Map<String, Object> response = new HashMap<>();
                response.put("message", "Email and password are required");

                return ResponseEntity.badRequest().body(response);
            }

            User user = userService.loginUser(email, password);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Login successful");
            response.put("id", user.getId());
            response.put("name", user.getName());
            response.put("email", user.getEmail());
            response.put("role", user.getRole());

            return ResponseEntity.ok(response);

        } catch (RuntimeException exception) {
            Map<String, Object> response = new HashMap<>();
            response.put("message", exception.getMessage());

            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(response);
        }
    }

    // Reset Password API
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
            @RequestBody Map<String, String> resetData) {

        try {
            String email = resetData.get("email");
            String newPassword = resetData.get("newPassword");

            if (email == null || email.isBlank()
                    || newPassword == null || newPassword.isBlank()) {

                Map<String, Object> response = new HashMap<>();
                response.put("message", "Email and new password are required");

                return ResponseEntity.badRequest().body(response);
            }

            userService.resetPassword(email, newPassword);

            Map<String, Object> response = new HashMap<>();
            response.put("message", "Password reset successful");

            return ResponseEntity.ok(response);

        } catch (RuntimeException exception) {
            Map<String, Object> response = new HashMap<>();
            response.put("message", exception.getMessage());

            return ResponseEntity.badRequest().body(response);
        }
    }
}
