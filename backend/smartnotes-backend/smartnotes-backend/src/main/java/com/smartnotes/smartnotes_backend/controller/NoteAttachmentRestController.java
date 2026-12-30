
package com.smartnotes.smartnotes_backend.controller;

import java.nio.file.Path;
import java.util.List;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.smartnotes.smartnotes_backend.entity.NoteAttachment;
import com.smartnotes.smartnotes_backend.repository.NoteAttachmentRepository;
import com.smartnotes.smartnotes_backend.service.NoteAttachmentService;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://smart-notes-organizer.netlify.app"
})
public class NoteAttachmentRestController {

    private final NoteAttachmentService attachmentService;
    private final NoteAttachmentRepository attachmentRepository;

    public NoteAttachmentRestController(
            NoteAttachmentService attachmentService,
            NoteAttachmentRepository attachmentRepository) {
        this.attachmentService = attachmentService;
        this.attachmentRepository = attachmentRepository;
    }

    // Upload attachment
    @PostMapping(
        value = "/notes/{noteId}/attachments",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<NoteAttachment> uploadAttachment(
            @PathVariable Long noteId,
            @RequestParam Long userId,
            @RequestParam("file") MultipartFile file) {

        NoteAttachment attachment = attachmentService.uploadFile(
                noteId, userId, file);

        return ResponseEntity.ok(attachment);
    }

    // Get attachments belonging to a note
    @GetMapping("/notes/{noteId}/attachments")
    public ResponseEntity<List<NoteAttachment>> getAttachments(
            @PathVariable Long noteId,
            @RequestParam Long userId) {

        return ResponseEntity.ok(
                attachmentService.getAttachments(noteId, userId));
    }

    // Download attachment
    @GetMapping("/attachments/{attachmentId}/download")
    public ResponseEntity<Resource> downloadAttachment(
            @PathVariable Long attachmentId,
            @RequestParam Long userId) {

        Path filePath = attachmentService.getAttachmentPath(
                attachmentId, userId);

        NoteAttachment attachment = attachmentRepository
                .findById(attachmentId)
                .orElseThrow(() ->
                        new RuntimeException("Attachment not found"));

        Resource resource = new FileSystemResource(filePath);

        MediaType mediaType = MediaType.APPLICATION_OCTET_STREAM;

        try {
            if (attachment.getFileType() != null) {
                mediaType = MediaType.parseMediaType(
                        attachment.getFileType());
            }
        } catch (Exception ignored) {
            // Use the default binary content type
        }

        ContentDisposition disposition = ContentDisposition.attachment()
                .filename(attachment.getFileName())
                .build();

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CONTENT_DISPOSITION,
                        disposition.toString())
                .body(resource);
    }

    // Delete attachment
    @DeleteMapping("/attachments/{attachmentId}")
    public ResponseEntity<String> deleteAttachment(
            @PathVariable Long attachmentId,
            @RequestParam Long userId) {

        attachmentService.deleteAttachment(attachmentId, userId);

        return ResponseEntity.ok("Attachment deleted successfully");
    }
}
