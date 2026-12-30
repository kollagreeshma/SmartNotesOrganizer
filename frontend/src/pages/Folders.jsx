import { useState } from "react";
import { DEFAULT_FOLDERS } from "../constants";
import NoteCard from "../components/NoteCard";

function Folders({
  allNotes = [],
  onToggleFavorite,
  onEdit,
  onArchive,
  onRestore,
  onDelete,
  onPermanentDelete,
  onRestoreFromTrash,
}) {
  const [selectedFolder, setSelectedFolder] = useState(null);

  const folderNotes = allNotes.filter(
    (note) => note.folder === selectedFolder && !note.trashed,
  );

  return (
    <section className="folders-page">
      <div className="folders-header">
        <div>
          <p className="folders-subtitle">YOUR WORKSPACE</p>
          <h2>{selectedFolder || "My Folders"}</h2>
          <p className="folders-description">
            {selectedFolder
              ? `Notes inside your ${selectedFolder} folder.`
              : "Keep your notes organized in one place."}
          </p>
        </div>

        <div className="folders-count">
          <span>📁</span>
          <div>
            <strong>
              {selectedFolder ? folderNotes.length : DEFAULT_FOLDERS.length}
            </strong>
            <small>{selectedFolder ? "Total Notes" : "Total Folders"}</small>
          </div>
        </div>
      </div>

      {selectedFolder ? (
        <>
          <button
            className="folder-back-button"
            onClick={() => setSelectedFolder(null)}
          >
            ← Back to Folders
          </button>

          {folderNotes.length === 0 ? (
            <p className="folders-empty">No notes in this folder yet.</p>
          ) : (
            <div className="notes-grid">
              {folderNotes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  onToggleFavorite={onToggleFavorite}
                  onEdit={onEdit}
                  onArchive={onArchive}
                  onRestore={onRestore}
                  onDelete={onDelete}
                  onPermanentDelete={onPermanentDelete}
                  onRestoreFromTrash={onRestoreFromTrash}
                />
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="folders-grid">
          {DEFAULT_FOLDERS.map((folder, index) => {
            const count = allNotes.filter(
              (note) => note.folder === folder && !note.trashed,
            ).length;

            return (
              <div
                className="folder-card"
                key={folder}
                onClick={() => setSelectedFolder(folder)}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    setSelectedFolder(folder);
                  }
                }}
              >
                <div className="folder-card-top">
                  <div className="folder-icon">📁</div>
                  <span className="folder-number">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>

                <h3
                  style={{
                    color: "#ffffff",
                    WebkitTextFillColor: "#ffffff",
                    display: "block",
                    visibility: "visible",
                    opacity: 1,
                  }}
                >
                  {folder}
                </h3>
                <p>Organize your notes and ideas here.</p>

                <div className="folder-card-footer">
                  <span>{count} Notes</span>
                  <span>→</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default Folders;
