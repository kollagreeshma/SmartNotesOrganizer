function Header({ pageTitle, searchText, setSearchText, onCreateNote }) {
  return (
    <div className="dashboard-header">
      <div className="header-title">
        <h1>{pageTitle}</h1>
        <p>Manage all your notes in one place.</p>
      </div>

      <div className="header-actions">
        <div className="search-wrapper">
          <span className="search-icon">⌕</span>
          <input
            type="text"
            placeholder="Search your notes..."
            className="search-bar"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
        </div>

        <button className="create-button" onClick={onCreateNote}>
          <span>＋</span> Create Note
        </button>
      </div>
    </div>
  );
}

export default Header;
