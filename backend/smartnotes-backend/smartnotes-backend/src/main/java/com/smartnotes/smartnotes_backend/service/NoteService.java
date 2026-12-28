
package com.smartnotes.smartnotes_backend.service;

import java.util.List;
import java.util.Optional;

import org.springframework.stereotype.Service;

import com.smartnotes.smartnotes_backend.entity.Note;
import com.smartnotes.smartnotes_backend.entity.User;
import com.smartnotes.smartnotes_backend.repository.NoteRepository;
import com.smartnotes.smartnotes_backend.repository.UserRepository;

@Service
public class NoteService {

    private final NoteRepository noteRepository;
    private final UserRepository userRepository;

    public NoteService(NoteRepository noteRepository,
                       UserRepository userRepository) {
        this.noteRepository = noteRepository;
        this.userRepository = userRepository;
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

    public Note updateNote(Long id, Note updatedNote, Long userId) {

        Note existingNote = noteRepository.findByIdAndUser_Id(id, userId)
                .orElseThrow(() -> new RuntimeException("Note not found"));

        existingNote.setTitle(updatedNote.getTitle());
        existingNote.setDescription(updatedNote.getDescription());
        existingNote.setFolder(updatedNote.getFolder());
        existingNote.setCategory(updatedNote.getCategory());
        existingNote.setTags(updatedNote.getTags());
        existingNote.setDate(updatedNote.getDate());
        existingNote.setFavorite(updatedNote.isFavorite());
        existingNote.setArchived(updatedNote.isArchived());
        existingNote.setTrashed(updatedNote.isTrashed());
        return noteRepository.save(existingNote);
    }

    public void moveToTrash(Long id, Long userId) {

        Note note = noteRepository.findByIdAndUser_Id(id, userId)
                .orElseThrow(() -> new RuntimeException("Note not found"));

        note.setTrashed(true);
        noteRepository.save(note);
    }

    public void permanentlyDeleteNote(Long id, Long userId) {

        Note note = noteRepository.findByIdAndUser_Id(id, userId)
                .orElseThrow(() -> new RuntimeException("Note not found"));

        noteRepository.delete(note);
    }
}
