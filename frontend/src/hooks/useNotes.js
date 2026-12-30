import { useState, useEffect } from "react";

import {
  getNotes,
  createNote as createNoteAPI,
  updateNote as updateNoteAPI,
  deleteNote as deleteNoteAPI,
  permanentlyDeleteNote as permanentlyDeleteNoteAPI,
  getNoteVersions as getNoteVersionsAPI,
  restoreNoteVersion as restoreNoteVersionAPI,
} from "../services/apiService";

function useNotes(userId) {
  const [notes, setNotes] = useState([]);

  useEffect(() => {
    if (!userId) return;

    const loadNotes = async () => {
      try {
        const data = await getNotes(userId);
        setNotes(data);
      } catch (error) {
        console.error("Failed to load notes:", error);
      }
    };

    loadNotes();
  }, [userId]);

  const addNote = async (
    title,
    description,
    folder,
    category,
    tags,
    reminderDate,
    reminderTime,
  ) => {
    if (!userId) return;

    const newNote = {
      title,
      description,
      folder,
      category,
      tags,
      reminderDate,
      reminderTime,
      date: new Date().toISOString().split("T")[0],
      favorite: false,
      archived: false,
      trashed: false,
    };

    try {
      const savedNote = await createNoteAPI(newNote, userId);
      setNotes((prevNotes) => [savedNote, ...prevNotes]);
    } catch (error) {
      console.error("Failed to create note:", error);
    }
  };

  const updateNote = async (
    id,
    title,
    description,
    folder,
    category,
    tags,
    reminderDate,
    reminderTime,
  ) => {
    const existingNote = notes.find((note) => note.id === id);
    if (!existingNote || !userId) return;

    const updatedNote = {
      ...existingNote,
      title,
      description,
      folder,
      category,
      tags,
      reminderDate,
      reminderTime,
    };

    try {
      const savedNote = await updateNoteAPI(id, updatedNote, userId);
      setNotes((prevNotes) =>
        prevNotes.map((note) => (note.id === id ? savedNote : note)),
      );
    } catch (error) {
      console.error("Failed to update note:", error);
    }
  };

  const toggleFavorite = async (id) => {
    const note = notes.find((item) => item.id === id);
    if (!note || !userId) return;

    const updatedNote = { ...note, favorite: !note.favorite };

    try {
      const savedNote = await updateNoteAPI(id, updatedNote, userId);
      setNotes((prevNotes) =>
        prevNotes.map((item) => (item.id === id ? savedNote : item)),
      );
    } catch (error) {
      console.error("Failed to update favorite:", error);
    }
  };

  const archiveNote = async (id) => {
    const note = notes.find((item) => item.id === id);
    if (!note || !userId) return;

    const updatedNote = { ...note, archived: true };

    try {
      const savedNote = await updateNoteAPI(id, updatedNote, userId);
      setNotes((prevNotes) =>
        prevNotes.map((item) => (item.id === id ? savedNote : item)),
      );
    } catch (error) {
      console.error("Failed to archive note:", error);
    }
  };

  const restoreNote = async (id) => {
    const note = notes.find((item) => item.id === id);
    if (!note || !userId) return;

    const updatedNote = { ...note, archived: false };

    try {
      const savedNote = await updateNoteAPI(id, updatedNote, userId);
      setNotes((prevNotes) =>
        prevNotes.map((item) => (item.id === id ? savedNote : item)),
      );
    } catch (error) {
      console.error("Failed to restore note:", error);
    }
  };

  const deleteNote = async (id) => {
    if (!userId) return;

    try {
      await deleteNoteAPI(id, userId);
      setNotes((prevNotes) =>
        prevNotes.map((note) =>
          note.id === id ? { ...note, trashed: true } : note,
        ),
      );
    } catch (error) {
      console.error("Failed to move note to Trash:", error);
    }
  };

  const restoreFromTrash = async (id) => {
    const note = notes.find((item) => item.id === id);
    if (!note || !userId) return;

    const updatedNote = { ...note, trashed: false };

    try {
      const savedNote = await updateNoteAPI(id, updatedNote, userId);
      setNotes((prevNotes) =>
        prevNotes.map((item) => (item.id === id ? savedNote : item)),
      );
    } catch (error) {
      console.error("Failed to restore note from Trash:", error);
    }
  };

  const permanentlyDeleteNote = async (id) => {
    if (!userId) return;

    try {
      await permanentlyDeleteNoteAPI(id, userId);
      setNotes((prevNotes) => prevNotes.filter((note) => note.id !== id));
    } catch (error) {
      console.error("Failed to permanently delete note:", error);
    }
  };

  // Fetch version history for a note
  const getNoteVersions = async (id) => {
    if (!userId) return [];

    try {
      return await getNoteVersionsAPI(id, userId);
    } catch (error) {
      console.error("Failed to load note versions:", error);
      return [];
    }
  };

  // Restore a selected version
  const restoreNoteVersion = async (id, versionId) => {
    if (!userId) return null;

    try {
      const restoredNote = await restoreNoteVersionAPI(id, versionId, userId);

      setNotes((prevNotes) =>
        prevNotes.map((note) => (note.id === id ? restoredNote : note)),
      );

      return restoredNote;
    } catch (error) {
      console.error("Failed to restore note version:", error);
      return null;
    }
  };

  return {
    notes,
    addNote,
    updateNote,
    toggleFavorite,
    archiveNote,
    restoreNote,
    deleteNote,
    restoreFromTrash,
    permanentlyDeleteNote,
    getNoteVersions,
    restoreNoteVersion,
  };
}

export default useNotes;
