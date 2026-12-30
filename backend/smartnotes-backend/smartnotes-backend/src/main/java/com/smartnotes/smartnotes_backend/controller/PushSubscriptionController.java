
package com.smartnotes.smartnotes_backend.controller;

import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smartnotes.smartnotes_backend.service.PushSubscriptionService;

@RestController
@RequestMapping("/api/push")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://smart-notes-organizer.netlify.app"
})
public class PushSubscriptionController {

    private final PushSubscriptionService subscriptionService;

    @Value("${VAPID_PUBLIC_KEY:}")
    private String vapidPublicKey;

    public PushSubscriptionController(
            PushSubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @org.springframework.web.bind.annotation.GetMapping("/public-key")
    public ResponseEntity<Map<String, String>> getPublicKey() {
        return ResponseEntity.ok(
                Map.of("publicKey", vapidPublicKey));
    }

    @PostMapping("/subscribe")
    public ResponseEntity<String> subscribe(
            @RequestBody Map<String, Object> request) {

        Long userId = Long.valueOf(request.get("userId").toString());

        @SuppressWarnings("unchecked")
        Map<String, Object> keys =
                (Map<String, Object>) request.get("keys");

        String endpoint = request.get("endpoint").toString();
        String p256dh = keys.get("p256dh").toString();
        String auth = keys.get("auth").toString();

        subscriptionService.saveSubscription(
                userId, endpoint, p256dh, auth);

        return ResponseEntity.ok("Push subscription saved");
    }

    @DeleteMapping("/unsubscribe")
    public ResponseEntity<String> unsubscribe(
            @RequestParam String endpoint) {

        subscriptionService.deleteSubscription(endpoint);
        return ResponseEntity.ok("Push subscription deleted");
    }
}
