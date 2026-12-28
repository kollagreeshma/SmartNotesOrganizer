import {
  getTotalFavorites,
  getTotalArchived,
  getTotalTrash,
} from "../utils/noteHelpers";

function StatsCards({ notes }) {
  const totalNotes = notes.filter(
    (note) => !note.trashed && !note.archived,
  ).length;

  const totalFavorites = getTotalFavorites(notes);
  const totalArchived = getTotalArchived(notes);
  const totalTrash = getTotalTrash(notes);
  const totalFolders = 5;

  const stats = [
    {
      title: "Total Notes",
      count: totalNotes,
      icon: "📝",
      color: "blue",
    },
    {
      title: "Favorites",
      count: totalFavorites,
      icon: "⭐",
      color: "yellow",
    },
    {
      title: "Folders",
      count: totalFolders,
      icon: "📁",
      color: "purple",
    },
    {
      title: "Archived",
      count: totalArchived,
      icon: "📦",
      color: "green",
    },
    {
      title: "Trash",
      count: totalTrash,
      icon: "🗑️",
      color: "red",
    },
  ];

  return (
    <div className="stats-container">
      {stats.map((stat) => (
        <div className="stat-card" key={stat.title}>
          <div className="stat-card-top">
            <span className={`stat-icon ${stat.color}`}>{stat.icon}</span>
          </div>

          <h2>{stat.count}</h2>
          <p>{stat.title}</p>
        </div>
      ))}
    </div>
  );
}

export default StatsCards;
