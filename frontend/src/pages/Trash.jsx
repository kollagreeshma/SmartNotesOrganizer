import NotesList from "../components/NotesList.jsx";

function Trash({
  notes,
  onToggleFavorite,
  onDelete,
  onPermanentDelete,
  onRestoreFromTrash,
}) {
  return (
    <section className="recent-notes">
      <h2>Trash</h2>

      <NotesList
        notes={notes}
        onToggleFavorite={onToggleFavorite}
        onDelete={onDelete}
        onPermanentDelete={onPermanentDelete}
        onRestoreFromTrash={onRestoreFromTrash}
      />
    </section>
  );
}

export default Trash;
