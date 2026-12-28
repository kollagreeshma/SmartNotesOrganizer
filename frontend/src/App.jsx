import { useState } from "react";
import "./App.css";

import Sidebar from "./components/Sidebar";
import Header from "./components/Header";
import StatsCards from "./components/StatsCards";
import NoteForm from "./components/NoteForm";

import Dashboard from "./pages/Dashboard";
import AllNotes from "./pages/AllNotes";
import Favorites from "./pages/Favorites";
import Archived from "./pages/Archived";
import Trash from "./pages/Trash";
import Folders from "./pages/Folders";

import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";

import useNotes from "./hooks/useNotes";
import { filterNotes } from "./utils/noteHelpers";
import { DEFAULT_FOLDERS } from "./constants";

function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("currentUser");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [authPage, setAuthPage] = useState("welcome");

  const {
    notes,
    addNote,
    updateNote,
    toggleFavorite,
    archiveNote,
    restoreNote,
    deleteNote,
    restoreFromTrash,
    permanentlyDeleteNote,
  } = useNotes(currentUser?.id);

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [folder, setFolder] = useState(DEFAULT_FOLDERS[0] || "");
  const [editId, setEditId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");

  function handleLoginSuccess(user) {
    localStorage.setItem("currentUser", JSON.stringify(user));
    setCurrentUser(user);
    setActivePage("Dashboard");
  }

  function handleLogout() {
    localStorage.removeItem("currentUser");
    setCurrentUser(null);
    setAuthPage("welcome");
  }

  function handleSaveNote() {
    if (!title.trim() || !description.trim()) {
      alert("Please enter both title and description.");
      return;
    }

    addNote(title.trim(), description.trim(), folder, category, tags);
    handleCloseForm();
  }

  function handleEditNote(note) {
    setEditId(note.id);
    setTitle(note.title);
    setDescription(note.description);
    setFolder(note.folder || DEFAULT_FOLDERS[0] || "");
    setCategory(note.category || "");
    setTags(note.tags || "");
    setShowForm(true);
  }

  function handleUpdateNote() {
    if (!title.trim() || !description.trim()) {
      alert("Please enter both title and description.");
      return;
    }

    updateNote(
      editId,
      title.trim(),
      description.trim(),
      folder,
      category,
      tags,
    );

    handleCloseForm();
  }

  function handleCloseForm() {
    setTitle("");
    setDescription("");
    setCategory("");
    setTags("");
    setFolder(DEFAULT_FOLDERS[0] || "");
    setEditId(null);
    setShowForm(false);
  }

  function handleCreateNote() {
    setEditId(null);
    setTitle("");
    setDescription("");
    setCategory("");
    setTags("");
    setFolder(DEFAULT_FOLDERS[0] || "");
    setShowForm(true);
  }
  function handleApplyOrganization(organization) {
    setCategory(organization.category || "");
    setTags(organization.tags || "");
    setShowForm(true);
  }
  const filteredNotes = filterNotes(notes, searchText, activePage);

  const pageProps = {
    notes: filteredNotes,
    onToggleFavorite: toggleFavorite,
    onEdit: handleEditNote,
    onArchive: archiveNote,
    onRestore: restoreNote,
    onDelete: deleteNote,
    onPermanentDelete: permanentlyDeleteNote,
    onRestoreFromTrash: restoreFromTrash,
  };

  function renderPage() {
    switch (activePage) {
      case "All Notes":
        return <AllNotes {...pageProps} />;
      case "Favorites":
        return <Favorites {...pageProps} />;
      case "Archived":
        return <Archived {...pageProps} />;
      case "Trash":
        return <Trash {...pageProps} />;
      case "Folders":
        return <Folders {...pageProps} allNotes={notes} />;
      case "Dashboard":
      default:
        return (
          <Dashboard
            {...pageProps}
            allNotes={notes}
            onApplyOrganization={handleApplyOrganization}
          />
        );
    }
  }

  function getPageTitle() {
    switch (activePage) {
      case "All Notes":
        return "All Notes";
      case "Favorites":
        return "My Favorite Notes";
      case "Archived":
        return "Archived Notes";
      case "Folders":
        return "My Folders";
      case "Trash":
        return "Trash";
      default:
        return "Welcome to Smart Notes";
    }
  }

  if (!currentUser) {
    if (authPage === "login") {
      return (
        <Login
          onLoginSuccess={handleLoginSuccess}
          onShowRegister={() => setAuthPage("register")}
          onForgotPassword={() => setAuthPage("forgot")}
        />
      );
    }

    if (authPage === "register") {
      return <Register onShowLogin={() => setAuthPage("login")} />;
    }

    if (authPage === "forgot") {
      return <ForgotPassword onShowLogin={() => setAuthPage("login")} />;
    }

    return (
      <div className="welcome-container">
        <div className="welcome-card">
          <div className="welcome-logo">✦</div>

          <p className="welcome-tagline">YOUR PERSONAL PRODUCTIVITY SPACE</p>

          <h1>
            Smart Notes
            <span> Organizer</span>
          </h1>

          <p className="welcome-description">
            Capture your thoughts, organize your ideas, and keep everything
            important in one beautiful place.
          </p>

          <div className="welcome-features">
            <div className="welcome-feature">📝 Easy Note Taking</div>
            <div className="welcome-feature">📁 Smart Organization</div>
            <div className="welcome-feature">⭐ Quick Favorites</div>
          </div>

          <div className="welcome-buttons">
            <button
              className="welcome-login-button"
              onClick={() => setAuthPage("login")}
            >
              Login
            </button>

            <button
              className="welcome-register-button"
              onClick={() => setAuthPage("register")}
            >
              Create Account
            </button>
          </div>

          <p className="welcome-footer">
            Organize better. Think clearer. Stay productive.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="app">
      <Sidebar activePage={activePage} setActivePage={setActivePage} />

      <main className="main-content">
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            padding: "10px 20px",
          }}
        >
          <span style={{ marginRight: "15px" }}>
            Welcome, {currentUser.name}
          </span>

          <button className="logout-button" onClick={handleLogout}>
            Logout
          </button>
        </div>

        <Header
          pageTitle={getPageTitle()}
          searchText={searchText}
          setSearchText={setSearchText}
          onCreateNote={handleCreateNote}
        />

        {activePage === "Dashboard" && <StatsCards notes={notes} />}

        {renderPage()}

        {showForm && (
          <NoteForm
            title={title}
            setTitle={setTitle}
            description={description}
            setDescription={setDescription}
            folder={folder}
            setFolder={setFolder}
            category={category}
            setCategory={setCategory}
            tags={tags}
            setTags={setTags}
            editId={editId}
            onSave={handleSaveNote}
            onUpdate={handleUpdateNote}
            onClose={handleCloseForm}
          />
        )}
      </main>
    </div>
  );
}

export default App;
