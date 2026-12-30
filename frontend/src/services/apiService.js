import API_BASE_URL from "./api";

export async function getNotes(userId) {
  const response = await fetch(`${API_BASE_URL}/notes?userId=${userId}`);

  if (!response.ok) {
    throw new Error("Failed to fetch notes");
  }

  return response.json();
}

export async function createNote(note, userId) {
  const response = await fetch(`${API_BASE_URL}/notes?userId=${userId}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(note),
  });

  if (!response.ok) {
    throw new Error("Failed to create note");
  }

  return response.json();
}

export async function updateNote(id, note, userId) {
  const response = await fetch(`${API_BASE_URL}/notes/${id}?userId=${userId}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(note),
  });

  if (!response.ok) {
    throw new Error("Failed to update note");
  }

  return response.json();
}

export async function deleteNote(id, userId) {
  const response = await fetch(`${API_BASE_URL}/notes/${id}?userId=${userId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete note");
  }

  return true;
}

export async function permanentlyDeleteNote(id, userId) {
  const response = await fetch(
    `${API_BASE_URL}/notes/${id}/permanent?userId=${userId}`,
    {
      method: "DELETE",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to permanently delete note");
  }

  return true;
}

// Get previous versions of a note
export async function getNoteVersions(id, userId) {
  const response = await fetch(
    `${API_BASE_URL}/notes/${id}/versions?userId=${userId}`,
  );

  if (!response.ok) {
    throw new Error("Failed to fetch note versions");
  }

  return response.json();
}

// Restore a selected note version
export async function restoreNoteVersion(id, versionId, userId) {
  const response = await fetch(
    `${API_BASE_URL}/notes/${id}/versions/${versionId}/restore?userId=${userId}`,
    {
      method: "POST",
    },
  );

  if (!response.ok) {
    throw new Error("Failed to restore note version");
  }

  return response.json();
}
