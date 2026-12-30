
package com.smartnotes.smartnotes_backend.service;

import java.security.Security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import org.bouncycastle.jce.provider.BouncyCastleProvider;

import nl.martijndwars.webpush.Notification;
import nl.martijndwars.webpush.PushService;

import com.smartnotes.smartnotes_backend.entity.PushSubscription;

@Service
public class WebPushService {

    private final PushService pushService;

    public WebPushService(
            @Value("${VAPID_PUBLIC_KEY:}") String publicKey,
            @Value("${VAPID_PRIVATE_KEY:}") String privateKey,
            @Value("${VAPID_SUBJECT:}") String subject) throws Exception {

        Security.addProvider(new BouncyCastleProvider());

        if (publicKey.isBlank() || privateKey.isBlank() || subject.isBlank()) {
            this.pushService = null;
        } else {
            this.pushService = new PushService(
                    publicKey,
                    privateKey,
                    subject
            );
        }
    }

    public void sendNotification(
            PushSubscription subscription,
            String title,
            String message) throws Exception {

        if (pushService == null) {
            throw new IllegalStateException(
                    "VAPID configuration is missing. Push notifications cannot be sent."
            );
        }

        String payload = String.format(
                "{\"title\":\"%s\",\"body\":\"%s\"}",
                title.replace("\"", "\\\""),
                message.replace("\"", "\\\"")
        );

        Notification notification = new Notification(
                subscription.getEndpoint(),
                subscription.getP256dh(),
                subscription.getAuth(),
                payload
        );

        pushService.send(notification);
    }
}
