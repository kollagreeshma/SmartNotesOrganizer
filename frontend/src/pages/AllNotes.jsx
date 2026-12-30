import NotesList from "../components/NotesList";

function AllNotes({
  notes,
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
  return (
    <section className="recent-notes">
      <h2>All Notes</h2>

      <NotesList
        notes={notes}
        onToggleFavorite={onToggleFavorite}
        onEdit={onEdit}
        onArchive={onArchive}
        onRestore={onRestore}
        onDelete={onDelete}
        onPermanentDelete={onPermanentDelete}
        onRestoreFromTrash={onRestoreFromTrash}
        onGetNoteVersions={onGetNoteVersions}
        onRestoreNoteVersion={onRestoreNoteVersion}
      />
    </section>
  );
}

export default AllNotes;
