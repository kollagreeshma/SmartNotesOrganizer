import NoteCard from "./NoteCard";

function NotesList({
  notes,
  onToggleFavorite,
  onEdit,
  onArchive,
  onRestore,
  onDelete,
  onPermanentDelete,
  onRestoreFromTrash,
}) {
  return (
    <div className="notes-container">
      {notes.length === 0 ? (
        <p>No notes found.</p>
      ) : (
        notes.map((note) => (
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
        ))
      )}
    </div>
  );
}

export default NotesList;
