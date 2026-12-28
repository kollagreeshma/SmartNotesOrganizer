package com.smartnotes.smartnotes_backend.controller;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class NoteController {

    @GetMapping("/health")
    public String healthCheck() {
        return "Smart Notes Backend is running successfully!";
    }
}