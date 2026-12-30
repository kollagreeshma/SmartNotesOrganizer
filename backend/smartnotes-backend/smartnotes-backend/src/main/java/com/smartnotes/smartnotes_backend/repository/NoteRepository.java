package com.smartnotes.smartnotes_backend.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.smartnotes.smartnotes_backend.entity.Note;

@Repository
public interface NoteRepository extends JpaRepository<Note, Long> {

    List<Note> findByUser_Id(Long userId);

    Optional<Note> findByIdAndUser_Id(Long id, Long userId);

    List<Note> findByReminderDateIsNotNullAndReminderTimeIsNotNull();
}