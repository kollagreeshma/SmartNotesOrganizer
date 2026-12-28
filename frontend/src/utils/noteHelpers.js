export const getTotalFavorites = (notes) => {
  return notes.filter(
    (note) => note.favorite && !note.archived && !note.trashed,
  ).length;
};

export const getTotalArchived = (notes) => {
  return notes.filter((note) => note.archived && !note.trashed).length;
};

export const getTotalTrash = (notes) => {
  return notes.filter((note) => note.trashed).length;
};

export const filterNotes = (notes, searchText, activePage) => {
  return notes.filter((note) => {
    const matchesSearch =
      note.title.toLowerCase().includes(searchText.toLowerCase()) ||
      note.description.toLowerCase().includes(searchText.toLowerCase());

    if (!matchesSearch) return false;

    if (activePage === "Trash") return note.trashed;

    if (note.trashed) return false;

    if (activePage === "Archived") return note.archived;

    if (note.archived) return false;

    if (activePage === "Favorites") return note.favorite;

    return true;
  });
};
