package com.smartnotes.smartnotes_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.smartnotes.smartnotes_backend.entity.PushSubscription;
import com.smartnotes.smartnotes_backend.entity.User;

public interface PushSubscriptionRepository
        extends JpaRepository<PushSubscription, Long> {

    List<PushSubscription> findByUser(User user);

    boolean existsByEndpoint(String endpoint);

    void deleteByEndpoint(String endpoint);
}