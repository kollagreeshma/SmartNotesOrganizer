
package com.smartnotes.smartnotes_backend.service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.smartnotes.smartnotes_backend.entity.Note;
import com.smartnotes.smartnotes_backend.entity.NoteVersion;
import com.smartnotes.smartnotes_backend.entity.User;
import com.smartnotes.smartnotes_backend.repository.NoteRepository;
import com.smartnotes.smartnotes_backend.repository.NoteVersionRepository;
import com.smartnotes.smartnotes_backend.repository.UserRepository;

@Service
public class NoteService {

    private final NoteRepository noteRepository;
    private final UserRepository userRepository;
    private final NoteVersionRepository noteVersionRepository;

    public NoteService(NoteRepository noteRepository,
                       UserRepository userRepository,
                       NoteVersionRepository noteVersionRepository) {
        this.noteRepository = noteRepository;
        this.userRepository = userRepository;
        this.noteVersionRepository = noteVersionRepository;
    }

    private User getUser(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public List<Note> getAllNotes(Long userId) {
        return noteRepository.findByUser_Id(userId);
    }

    public Optional<Note> getNoteById(Long id, Long userId) {
        return noteRepository.findByIdAndUser_Id(id, userId);
    }

    public Note createNote(Note note, Long userId) {
        User user = getUser(userId);
        note.setUser(user);
        return noteRepository.save(note);
    }

    @Transactional
    public Note updateNote(Long id, Note updatedNote, Long userId) {

        Note existingNote = noteRepository.findByIdAndUser_Id(id, userId)
                .orElseThrow(() -> new RuntimeException("Note not found"));

        // Save previous content before updating
        NoteVersion version = new NoteVersion();
        version.setNoteId(existingNote.getId());
        version.setTitle(existingNote.getTitle());
        version.setDescription(existingNote.getDescription());
        version.setSavedAt(LocalDateTime.now());

        noteVersionRepository.save(version);

        // Update note with new content
        existingNote.setTitle(updatedNote.getTitle());
        existingNote.setDescription(updatedNote.getDescription());
        existingNote.setFolder(updatedNote.getFolder());
        existingNote.setCategory(updatedNote.getCategory());
        existingNote.setTags(updatedNote.getTags());
        existingNote.setDate(updatedNote.getDate());
        existingNote.setReminderDate(updatedNote.getReminderDate());
        existingNote.setReminderTime(updatedNote.getReminderTime());
        existingNote.setFavorite(updatedNote.isFavorite());
        existingNote.setArchived(updatedNote.isArchived());
        existingNote.setTrashed(updatedNote.isTrashed());

        return noteRepository.save(existingNote);
    }

    public List<NoteVersion> getNoteVersions(Long id, Long userId) {

        noteRepository.findByIdAndUser_Id(id, userId)
                .orElseThrow(() -> new RuntimeException("Note not found"));

        return noteVersionRepository.findByNoteIdOrderBySavedAtDesc(id);
    }

    @Transactional
    public Note restoreNoteVersion(Long noteId, Long versionId, Long userId) {

        Note existingNote = noteRepository.findByIdAndUser_Id(noteId, userId)
                .orElseThrow(() -> new RuntimeException("Note not found"));

        NoteVersion selectedVersion = noteVersionRepository.findById(versionId)
                .filter(version -> version.getNoteId().equals(noteId))
                .orElseThrow(() -> new RuntimeException("Version not found"));

        // Preserve current content before restoring
        NoteVersion currentVersion = new NoteVersion();
        currentVersion.setNoteId(existingNote.getId());
        currentVersion.setTitle(existingNote.getTitle());
        currentVersion.setDescription(existingNote.getDescription());
        currentVersion.setSavedAt(LocalDateTime.now());

        noteVersionRepository.save(currentVersion);

        // Restore selected content
        existingNote.setTitle(selectedVersion.getTitle());
        existingNote.setDescription(selectedVersion.getDescription());

        return noteRepository.save(existingNote);
    }

    public void moveToTrash(Long id, Long userId) {

        Note note = noteRepository.findByIdAndUser_Id(id, userId)
                .orElseThrow(() -> new RuntimeException("Note not found"));

        note.setTrashed(true);
        noteRepository.save(note);
    }

    @Transactional
    public void permanentlyDeleteNote(Long id, Long userId) {

        Note note = noteRepository.findByIdAndUser_Id(id, userId)
                .orElseThrow(() -> new RuntimeException("Note not found"));

        // Delete associated versions before deleting the note
        List<NoteVersion> versions =
                noteVersionRepository.findByNoteIdOrderBySavedAtDesc(id);

        noteVersionRepository.deleteAll(versions);

        noteRepository.delete(note);
    }
}
