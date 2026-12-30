package com.smartnotes.smartnotes_backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smartnotes.smartnotes_backend.entity.ReminderDelivery;

@Repository
public interface ReminderDeliveryRepository
        extends JpaRepository<ReminderDelivery, Long> {

    boolean existsByReminderKey(String reminderKey);
}