function NoteCard({
  note,
  onToggleFavorite,
  onEdit,
  onArchive,
  onRestore,
  onDelete,
  onPermanentDelete,
  onRestoreFromTrash,
}) {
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
    </div>
  );
}

export default NoteCard;
