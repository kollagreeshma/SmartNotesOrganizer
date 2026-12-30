
package com.smartnotes.smartnotes_backend.service;

import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartnotes.smartnotes_backend.entity.PushSubscription;
import com.smartnotes.smartnotes_backend.entity.User;
import com.smartnotes.smartnotes_backend.repository.PushSubscriptionRepository;
import com.smartnotes.smartnotes_backend.repository.UserRepository;

@Service
public class PushSubscriptionService {

    private final PushSubscriptionRepository subscriptionRepository;
    private final UserRepository userRepository;

    public PushSubscriptionService(
            PushSubscriptionRepository subscriptionRepository,
            UserRepository userRepository) {
        this.subscriptionRepository = subscriptionRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public void saveSubscription(
            Long userId,
            String endpoint,
            String p256dh,
            String auth) {

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Optional<PushSubscription> existing =
                subscriptionRepository.findAll().stream()
                        .filter(s -> s.getEndpoint().equals(endpoint))
                        .findFirst();

        PushSubscription subscription = existing.orElseGet(
                PushSubscription::new);

        subscription.setEndpoint(endpoint);
        subscription.setP256dh(p256dh);
        subscription.setAuth(auth);
        subscription.setUser(user);

        subscriptionRepository.save(subscription);
    }

    @Transactional
    public void deleteSubscription(String endpoint) {
        subscriptionRepository.deleteByEndpoint(endpoint);
    }
}
