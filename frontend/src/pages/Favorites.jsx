import NotesList from "../components/NotesList";

function Favorites({
  notes,
  onToggleFavorite,
  onEdit,
  onArchive,
  onRestore,
  onDelete,
  onPermanentDelete,
}) {
  return (
    <section className="recent-notes">
      <h2>Favorite Notes</h2>

      <NotesList
        notes={notes}
        onToggleFavorite={onToggleFavorite}
        onEdit={onEdit}
        onArchive={onArchive}
        onRestore={onRestore}
        onDelete={onDelete}
        onPermanentDelete={onPermanentDelete}
      />
    </section>
  );
}

export default Favorites;
