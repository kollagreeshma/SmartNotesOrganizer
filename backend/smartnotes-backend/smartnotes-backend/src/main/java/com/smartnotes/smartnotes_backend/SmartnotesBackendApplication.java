package com.smartnotes.smartnotes_backend;

import java.net.InetAddress;
import org.springframework.scheduling.annotation.EnableScheduling;
import java.net.InetSocketAddress;
import java.net.Socket;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
@SpringBootApplication
@EnableScheduling
public class SmartnotesBackendApplication {

    public static void main(String[] args) {

        String host = "gateway01.ap-northeast-1.prod.aws.tidbcloud.com";

        try {
            for (InetAddress address : InetAddress.getAllByName(host)) {

                System.out.println("TiDB DNS address: " + address.getHostAddress());

                try (Socket socket = new Socket()) {
                    socket.connect(new InetSocketAddress(address, 4000), 10000);
                    System.out.println("TiDB TCP connection succeeded: " + address.getHostAddress());

                } catch (Exception e) {
                    System.out.println("TiDB TCP connection failed: " + address.getHostAddress() + " - " + e);
                }
            }

        } catch (Exception e) {
            System.out.println("TiDB DNS lookup failed: " + e);
        }

        SpringApplication.run(SmartnotesBackendApplication.class, args);
    }
}