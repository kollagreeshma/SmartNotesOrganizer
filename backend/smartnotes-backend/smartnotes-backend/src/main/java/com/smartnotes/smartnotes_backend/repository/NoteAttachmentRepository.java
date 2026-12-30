
package com.smartnotes.smartnotes_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smartnotes.smartnotes_backend.entity.NoteAttachment;

@Repository
public interface NoteAttachmentRepository
        extends JpaRepository<NoteAttachment, Long> {

    List<NoteAttachment> findByNoteIdOrderByUploadedAtDesc(Long noteId);

    void deleteByNoteId(Long noteId);
}
