
package com.smartnotes.smartnotes_backend.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.smartnotes.smartnotes_backend.entity.Note;
import com.smartnotes.smartnotes_backend.entity.NoteVersion;
import com.smartnotes.smartnotes_backend.service.NoteService;

@RestController
@RequestMapping("/api/notes")
@CrossOrigin(origins = {
    "http://localhost:5173",
    "https://smart-notes-organizer.netlify.app"
})
public class NoteRestController {

    private final NoteService noteService;

    public NoteRestController(NoteService noteService) {
        this.noteService = noteService;
    }

    @GetMapping
    public List<Note> getAllNotes(@RequestParam Long userId) {
        return noteService.getAllNotes(userId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Note> getNoteById(
            @PathVariable Long id,
            @RequestParam Long userId) {

        return noteService.getNoteById(id, userId)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Note> createNote(
            @RequestBody Note note,
            @RequestParam Long userId) {

        Note savedNote = noteService.createNote(note, userId);

        return ResponseEntity.status(HttpStatus.CREATED).body(savedNote);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Note> updateNote(
            @PathVariable Long id,
            @RequestBody Note note,
            @RequestParam Long userId) {

        try {
            Note updatedNote = noteService.updateNote(id, note, userId);
            return ResponseEntity.ok(updatedNote);
        } catch (RuntimeException exception) {
            return ResponseEntity.notFound().build();
        }
    }

    // Get all previous versions of a note
    @GetMapping("/{id}/versions")
    public ResponseEntity<List<NoteVersion>> getNoteVersions(
            @PathVariable Long id,
            @RequestParam Long userId) {

        try {
            List<NoteVersion> versions =
                    noteService.getNoteVersions(id, userId);

            return ResponseEntity.ok(versions);
        } catch (RuntimeException exception) {
            return ResponseEntity.notFound().build();
        }
    }

    // Restore a selected note version
    @PostMapping("/{id}/versions/{versionId}/restore")
    public ResponseEntity<Note> restoreNoteVersion(
            @PathVariable Long id,
            @PathVariable Long versionId,
            @RequestParam Long userId) {

        try {
            Note restoredNote =
                    noteService.restoreNoteVersion(id, versionId, userId);

            return ResponseEntity.ok(restoredNote);
        } catch (RuntimeException exception) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNote(
            @PathVariable Long id,
            @RequestParam Long userId) {

        try {
            noteService.moveToTrash(id, userId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException exception) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}/permanent")
    public ResponseEntity<Void> permanentlyDeleteNote(
            @PathVariable Long id,
            @RequestParam Long userId) {

        try {
            noteService.permanentlyDeleteNote(id, userId);
            return ResponseEntity.noContent().build();
        } catch (RuntimeException exception) {
            return ResponseEntity.notFound().build();
        }
    }
}
