
package com.smartnotes.smartnotes_backend.service;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import com.smartnotes.smartnotes_backend.entity.Note;
import com.smartnotes.smartnotes_backend.entity.NoteAttachment;
import com.smartnotes.smartnotes_backend.repository.NoteAttachmentRepository;
import com.smartnotes.smartnotes_backend.repository.NoteRepository;

@Service
public class NoteAttachmentService {

    private final NoteAttachmentRepository attachmentRepository;
    private final NoteRepository noteRepository;

    private final Path uploadDirectory =
            Paths.get("uploads").toAbsolutePath().normalize();

    public NoteAttachmentService(
            NoteAttachmentRepository attachmentRepository,
            NoteRepository noteRepository) {
        this.attachmentRepository = attachmentRepository;
        this.noteRepository = noteRepository;
    }

    public NoteAttachment uploadFile(
            Long noteId, Long userId, MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new RuntimeException("Please select a file");
        }

        if (file.getSize() > 10 * 1024 * 1024) {
            throw new RuntimeException("File size must not exceed 10 MB");
        }

        Note note = noteRepository.findByIdAndUser_Id(noteId, userId)
                .orElseThrow(() -> new RuntimeException("Note not found"));

        try {
            Files.createDirectories(uploadDirectory);

            String originalName = Paths.get(file.getOriginalFilename())
                    .getFileName().toString();

            String storedName = UUID.randomUUID().toString();

            String extension = "";
            int dotIndex = originalName.lastIndexOf(".");

            if (dotIndex >= 0) {
                extension = originalName.substring(dotIndex);
            }

            Path destination = uploadDirectory.resolve(
                    storedName + extension).normalize();

            if (!destination.startsWith(uploadDirectory)) {
                throw new RuntimeException("Invalid file path");
            }

            Files.copy(file.getInputStream(), destination);

            NoteAttachment attachment = new NoteAttachment();
            attachment.setNoteId(note.getId());
            attachment.setFileName(originalName);
            attachment.setFileType(file.getContentType());
            attachment.setFileSize(file.getSize());
            attachment.setFilePath(destination.getFileName().toString());
            attachment.setUploadedAt(LocalDateTime.now());

            return attachmentRepository.save(attachment);

        } catch (IOException e) {
            throw new RuntimeException("Failed to upload file", e);
        }
    }

    public List<NoteAttachment> getAttachments(
            Long noteId, Long userId) {

        noteRepository.findByIdAndUser_Id(noteId, userId)
                .orElseThrow(() -> new RuntimeException("Note not found"));

        return attachmentRepository
                .findByNoteIdOrderByUploadedAtDesc(noteId);
    }

    public Path getAttachmentPath(Long attachmentId, Long userId) {

        NoteAttachment attachment = getOwnedAttachment(
                attachmentId, userId);

        Path filePath = uploadDirectory
                .resolve(attachment.getFilePath())
                .normalize();

        if (!filePath.startsWith(uploadDirectory)) {
            throw new RuntimeException("Invalid file path");
        }

        if (!Files.exists(filePath)) {
            throw new RuntimeException("Attachment file not found");
        }

        return filePath;
    }

    @Transactional
    public void deleteAttachment(Long attachmentId, Long userId) {

        NoteAttachment attachment = getOwnedAttachment(
                attachmentId, userId);

        try {
            Path filePath = uploadDirectory
                    .resolve(attachment.getFilePath())
                    .normalize();

            if (filePath.startsWith(uploadDirectory)) {
                Files.deleteIfExists(filePath);
            }

            attachmentRepository.delete(attachment);

        } catch (IOException e) {
            throw new RuntimeException("Failed to delete attachment", e);
        }
    }

    private NoteAttachment getOwnedAttachment(
            Long attachmentId, Long userId) {

        NoteAttachment attachment = attachmentRepository
                .findById(attachmentId)
                .orElseThrow(() ->
                        new RuntimeException("Attachment not found"));

        noteRepository.findByIdAndUser_Id(
                attachment.getNoteId(), userId)
                .orElseThrow(() ->
                        new RuntimeException("Note not found"));

        return attachment;
    }
}
