package com.smartnotes.smartnotes_backend.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smartnotes.smartnotes_backend.entity.NoteVersion;

@Repository
public interface NoteVersionRepository extends JpaRepository<NoteVersion, Long> {

    List<NoteVersion> findByNoteIdOrderBySavedAtDesc(Long noteId);
}