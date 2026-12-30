package com.smartnotes.smartnotes_backend.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartnotes.smartnotes_backend.entity.Note;
import com.smartnotes.smartnotes_backend.entity.PushSubscription;
import com.smartnotes.smartnotes_backend.entity.ReminderDelivery;
import com.smartnotes.smartnotes_backend.repository.NoteRepository;
import com.smartnotes.smartnotes_backend.repository.PushSubscriptionRepository;
import com.smartnotes.smartnotes_backend.repository.ReminderDeliveryRepository;

@Service
public class ReminderScheduler {

    private final NoteRepository noteRepository;
    private final PushSubscriptionRepository subscriptionRepository;
    private final ReminderDeliveryRepository deliveryRepository;
    private final WebPushService webPushService;

    public ReminderScheduler(
            NoteRepository noteRepository,
            PushSubscriptionRepository subscriptionRepository,
            ReminderDeliveryRepository deliveryRepository,
            WebPushService webPushService) {

        this.noteRepository = noteRepository;
        this.subscriptionRepository = subscriptionRepository;
        this.deliveryRepository = deliveryRepository;
        this.webPushService = webPushService;
    }

    @Scheduled(fixedRate = 15000)
    @Transactional
    public void checkReminders() {

        System.out.println("Reminder scheduler is running: " + LocalDateTime.now());

        LocalDateTime now = LocalDateTime.now();

        List<Note> notes =
                noteRepository.findByReminderDateIsNotNullAndReminderTimeIsNotNull();

        for (Note note : notes) {

            System.out.println(
                    "Checking note ID: " + note.getId()
                    + ", date: " + note.getReminderDate()
                    + ", time: " + note.getReminderTime()
                    + ", user: " + (note.getUser() == null ? "null" : note.getUser().getId())
            );

            if (note.isTrashed()) {
                continue;
            }

            try {
                String reminderDate = note.getReminderDate();
                String reminderTime = note.getReminderTime();

                if (reminderDate == null || reminderTime == null
                        || reminderDate.isBlank() || reminderTime.isBlank()) {
                    continue;
                }

                LocalDateTime reminderDateTime;

                try {
                    reminderDateTime = LocalDateTime.parse(
                            reminderDate.trim() + "T" + reminderTime.trim()
                    );
                } catch (java.time.format.DateTimeParseException e) {
                    System.err.println(
                            "Invalid reminder date/time for note " + note.getId()
                            + ": date=" + reminderDate + ", time=" + reminderTime
                    );
                    continue;
                }

                if (now.isBefore(reminderDateTime)) {
                    continue;
                }

                String reminderKey =
                        note.getId() + "-"
                        + note.getReminderDate() + "-"
                        + note.getReminderTime();

                if (deliveryRepository.existsByReminderKey(reminderKey)) {
                    continue;
                }

                if (note.getUser() == null) {
                    continue;
                }

                List<PushSubscription> subscriptions =
                        subscriptionRepository.findByUser(note.getUser());

                if (subscriptions.isEmpty()) {
                    continue;
                }

                boolean sentSuccessfully = false;

                for (PushSubscription subscription : subscriptions) {
                    try {
                        webPushService.sendNotification(
                                subscription,
                                "Reminder: " + note.getTitle(),
                                "Your scheduled note reminder is due!"
                        );

                        sentSuccessfully = true;

                    } catch (Exception e) {
                        System.err.println(
                                "Push notification failed: " + e.getMessage()
                        );
                    }
                }

                if (sentSuccessfully) {
                    deliveryRepository.save(
                            new ReminderDelivery(reminderKey)
                    );
                }

            } catch (Exception e) {
                System.err.println(
                        "Reminder processing failed for note "
                        + note.getId() + ": " + e.getMessage()
                );
            }
        }
    }
}