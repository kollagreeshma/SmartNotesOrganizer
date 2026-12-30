import { MENU_ITEMS } from "../constants";

const menuIcons = {
  Dashboard: "⌂",
  "All Notes": "▤",
  Favorites: "☆",
  Folders: "▣",
  Archived: "▱",
  Trash: "♲",
};

function Sidebar({ activePage, setActivePage, isAdmin }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-logo">
        <span className="logo-icon">✦</span>
        <h2>SmartNotes</h2>
      </div>

      <p className="sidebar-label">WORKSPACE</p>

      <nav className="sidebar-nav">
        {MENU_ITEMS.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setActivePage(item)}
            className={`sidebar-item ${activePage === item ? "active" : ""}`}
          >
            <span className="sidebar-icon">{menuIcons[item] || "•"}</span>
            <span>{item}</span>
          </button>
        ))}

        {isAdmin && (
          <button
            type="button"
            onClick={() => setActivePage("Admin")}
            className={`sidebar-item ${activePage === "Admin" ? "active" : ""}`}
          >
            <span className="sidebar-icon">⚙</span>
            <span>Admin Panel</span>
          </button>
        )}
      </nav>

      <div className="sidebar-footer">Your notes, all in one place.</div>
    </aside>
  );
}

export default Sidebar;
