
package com.smartnotes.smartnotes_backend.controller;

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

            return ResponseEntity.status(HttpStatus.CREATED).body(
                Map.of(
                    "message", "Registration successful",
                    "id", savedUser.getId(),
                    "name", savedUser.getName(),
                    "email", savedUser.getEmail()
                )
            );

        } catch (RuntimeException exception) {

            return ResponseEntity.status(HttpStatus.CONFLICT).body(
                Map.of("message", exception.getMessage())
            );
        }
    }

 // User Login API
    @PostMapping("/login")
    public ResponseEntity<?> loginUser(
            @RequestBody Map<String, String> loginData) {
        try {
            User user = userService.loginUser(
                    loginData.get("email"),
                    loginData.get("password")
            );

            return ResponseEntity.ok(
                    Map.of(
                            "message", "Login successful",
                            "id", user.getId(),
                            "name", user.getName(),
                            "email", user.getEmail(),
                            "role", user.getRole()
                    )
            );
        } catch (RuntimeException exception) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(
                    Map.of("message", exception.getMessage())
            );
        }
    }
 // Reset Password API
    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(
            @RequestBody Map<String, String> resetData) {

        try {
            userService.resetPassword(
                resetData.get("email"),
                resetData.get("newPassword")
            );

            return ResponseEntity.ok(
                Map.of("message", "Password reset successful")
            );

        } catch (RuntimeException exception) {

            return ResponseEntity.badRequest().body(
                Map.of("message", exception.getMessage())
            );
        }
    }
}
