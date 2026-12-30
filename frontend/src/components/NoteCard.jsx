import { useState } from "react";
import {
  uploadAttachment,
  getAttachments,
  downloadAttachment,
  deleteAttachment,
} from "../services/noteAttachmentApi";
function NoteCard({
  note,
  onToggleFavorite,
  onEdit,
  onArchive,
  onRestore,
  onDelete,
  onPermanentDelete,
  onRestoreFromTrash,
  onGetNoteVersions,
  onRestoreNoteVersion,
}) {
  const [showVersions, setShowVersions] = useState(false);
  const [versions, setVersions] = useState([]);
  const [loadingVersions, setLoadingVersions] = useState(false);
  const [attachments, setAttachments] = useState([]);
  const [loadingAttachments, setLoadingAttachments] = useState(false);
  const [uploadingAttachment, setUploadingAttachment] = useState(false);
  const handleShowVersions = async () => {
    if (showVersions) {
      setShowVersions(false);
      return;
    }

    setShowVersions(true);
    setLoadingVersions(true);

    const data = await onGetNoteVersions(note.id);
    setVersions(data || []);
    setLoadingVersions(false);
  };

  const handleRestoreVersion = async (versionId) => {
    const confirmed = window.confirm(
      "Restore this version? Your current content will also be saved in history.",
    );

    if (!confirmed) return;

    const restoredNote = await onRestoreNoteVersion(note.id, versionId);

    if (restoredNote) {
      alert("Note version restored successfully!");

      const updatedVersions = await onGetNoteVersions(note.id);
      setVersions(updatedVersions || []);
    }
  };

  const handleShowAttachments = async () => {
    setLoadingAttachments(true);

    try {
      const currentUser = JSON.parse(localStorage.getItem("currentUser"));
      const userId = currentUser?.id;

      console.log("Current user:", currentUser);
      console.log("User ID:", userId);

      const response = await getAttachments(note.id, userId);

      setAttachments(response.data || []);
    } catch (error) {
      console.error("Failed to load attachments:", error);
      alert("Unable to load attachments.");
    } finally {
      setLoadingAttachments(false);
    }
  };

  const handleUploadAttachment = async (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      alert("File size must not exceed 10 MB.");
      event.target.value = "";
      return;
    }

    setUploadingAttachment(true);

    try {
      const currentUser = JSON.parse(localStorage.getItem("currentUser"));
      const userId = currentUser?.id;

      await uploadAttachment(note.id, userId, file);

      alert("File uploaded successfully!");
      await handleShowAttachments();
    } catch (error) {
      console.error("File upload failed:", error);
      alert("Unable to upload file.");
    } finally {
      setUploadingAttachment(false);
      event.target.value = "";
    }
  };

  const handleDownloadAttachment = async (attachment) => {
    try {
      const currentUser = JSON.parse(localStorage.getItem("currentUser"));
      const userId = currentUser?.id;

      const response = await downloadAttachment(attachment.id, userId);

      const url = window.URL.createObjectURL(new Blob([response.data]));

      const link = document.createElement("a");
      link.href = url;
      link.download = attachment.fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Download failed:", error);
      alert("Unable to download attachment.");
    }
  };

  const handleDeleteAttachment = async (attachmentId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this attachment?",
    );

    if (!confirmed) return;

    try {
      const currentUser = JSON.parse(localStorage.getItem("currentUser"));
      const userId = currentUser?.id;

      await deleteAttachment(attachmentId, userId);

      alert("Attachment deleted successfully!");

      await handleShowAttachments();
    } catch (error) {
      console.error("Attachment deletion failed:", error);
      alert("Unable to delete attachment.");
    }
  };

  return (
    <div className="note-card">
      <div className="note-card-header">
        <h3>{note.title}</h3>
        {note.favorite && <span className="note-favorite-star">★</span>}
      </div>

      {note.folder && (
        <span className="note-folder-label">📁 {note.folder}</span>
      )}

      <p className="note-description">{note.description}</p>

      {note.category && (
        <div className="note-category">
          <strong>Category:</strong> {note.category}
        </div>
      )}

      {note.tags && (
        <div className="note-tags">
          <strong>Tags:</strong>{" "}
          {Array.isArray(note.tags) ? note.tags.join(", ") : note.tags}
        </div>
      )}

      {(note.reminderDate || note.reminderTime) && (
        <div className="note-reminder">
          <strong>🔔 Reminder:</strong>
          <div>Date: {note.reminderDate || "Not set"}</div>
          <div>Time: {note.reminderTime || "Not set"}</div>
        </div>
      )}

      <div className="note-card-footer">
        <span className="note-date">{note.date}</span>

        <button
          className="favorite-button"
          onClick={() => onToggleFavorite(note.id)}
        >
          {note.favorite ? "★ Remove Favorite" : "☆ Add Favorite"}
        </button>
      </div>

      <div className="note-card-actions">
        {!note.trashed && (
          <>
            <button className="edit-button" onClick={() => onEdit(note)}>
              Edit
            </button>

            <button
              className="archive-button"
              onClick={() =>
                note.archived ? onRestore(note.id) : onArchive(note.id)
              }
            >
              {note.archived ? "Restore" : "Archive"}
            </button>

            <button className="delete-button" onClick={() => onDelete(note.id)}>
              Delete
            </button>

            <button className="archive-button" onClick={handleShowVersions}>
              {showVersions ? "Hide History" : "Version History"}
            </button>
          </>
        )}

        {note.trashed && (
          <>
            <button
              className="archive-button"
              onClick={() => onRestoreFromTrash(note.id)}
            >
              Restore
            </button>

            <button
              className="delete-button"
              onClick={() => onPermanentDelete(note.id)}
            >
              Delete Permanently
            </button>
          </>
        )}
      </div>

      {showVersions && (
        <div className="note-version-history">
          <h4>Previous Versions</h4>

          {loadingVersions ? (
            <p>Loading versions...</p>
          ) : versions.length === 0 ? (
            <p>No previous versions available.</p>
          ) : (
            versions.map((version) => (
              <div className="note-version-item" key={version.id}>
                <strong>{version.title || "Untitled"}</strong>

                <p>{version.description}</p>

                <small>
                  Saved:{" "}
                  {version.savedAt
                    ? new Date(version.savedAt).toLocaleString()
                    : "Unknown date"}
                </small>

                <button
                  className="archive-button"
                  onClick={() => handleRestoreVersion(version.id)}
                >
                  Restore This Version
                </button>
              </div>
            ))
          )}
        </div>
      )}

      {!note.trashed && (
        <div className="note-attachments">
          <h4>📎 Attachments</h4>

          <label className="choose-file-button">
            📁 Choose File
            <input
              type="file"
              onChange={handleUploadAttachment}
              disabled={uploadingAttachment}
            />
          </label>

          {uploadingAttachment && <p>Uploading file...</p>}

          <button className="archive-button" onClick={handleShowAttachments}>
            Show Attachments
          </button>

          {loadingAttachments ? (
            <p>Loading attachments...</p>
          ) : (
            attachments.map((attachment) => (
              <div className="note-attachment-item" key={attachment.id}>
                <span>{attachment.fileName}</span>

                <button
                  className="archive-button"
                  onClick={() => handleDownloadAttachment(attachment)}
                >
                  Download
                </button>

                <button
                  className="delete-button"
                  onClick={() => handleDeleteAttachment(attachment.id)}
                >
                  Remove
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export default NoteCard;
