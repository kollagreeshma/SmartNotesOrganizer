import { useState, useEffect, useRef } from "react";
import "./App.css";
import API_BASE_URL from "./services/api";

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
import AdminDashboard from "./pages/AdminDashboard";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";

import useNotes from "./hooks/useNotes";
import { filterNotes } from "./utils/noteHelpers";
import { DEFAULT_FOLDERS } from "./constants";
function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");

  const rawData = window.atob(base64);

  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}
function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem("currentUser");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const [authPage, setAuthPage] = useState("welcome");
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);
  const notifiedReminders = useRef(new Set());

  const [notificationPermission, setNotificationPermission] = useState(
    typeof Notification !== "undefined"
      ? Notification.permission
      : "unsupported",
  );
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
    getNoteVersions,
    restoreNoteVersion,
  } = useNotes(currentUser?.id);
  useEffect(() => {
    if (notificationPermission !== "granted") return;

    const checkReminders = () => {
      const now = new Date();

      notes.forEach((note) => {
        if (!note.reminderDate || !note.reminderTime) return;

        const reminderDateTime = new Date(
          `${note.reminderDate}T${note.reminderTime}`,
        );

        const reminderKey = `${note.id}-${note.reminderDate}-${note.reminderTime}`;
        const timeDifference = now.getTime() - reminderDateTime.getTime();

        if (
          timeDifference >= 0 &&
          timeDifference <= 60000 &&
          !notifiedReminders.current.has(reminderKey)
        ) {
          new Notification(`Reminder: ${note.title}`, {
            body: "Your scheduled note reminder is due!",
          });

          notifiedReminders.current.add(reminderKey);
        }
      });
    };

    checkReminders();

    const intervalId = setInterval(checkReminders, 15000);

    return () => clearInterval(intervalId);
  }, [notes, notificationPermission]);
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/service-worker.js")
        .then((registration) => {
          console.log("Service Worker registered:", registration);
        })
        .catch((error) => {
          console.error("Service Worker registration failed:", error);
        });
    }
  }, []);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [tags, setTags] = useState("");
  const [reminderDate, setReminderDate] = useState("");
  const [reminderTime, setReminderTime] = useState("");
  const [folder, setFolder] = useState(DEFAULT_FOLDERS[0] || "");
  const [editId, setEditId] = useState(null);
  const [searchText, setSearchText] = useState("");
  const [activePage, setActivePage] = useState("Dashboard");
  const isAdmin = currentUser?.role === "ADMIN";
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

    addNote(
      title.trim(),
      description.trim(),
      folder,
      category,
      tags,
      reminderDate,
      reminderTime,
    );
  }

  function handleEditNote(note) {
    setEditId(note.id);
    setTitle(note.title);
    setDescription(note.description);
    setFolder(note.folder || DEFAULT_FOLDERS[0] || "");
    setCategory(note.category || "");
    setTags(note.tags || "");
    setReminderDate(note.reminderDate || "");
    setReminderTime(note.reminderTime || "");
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
      reminderDate,
      reminderTime,
    );
    handleCloseForm();
  }

  function handleCloseForm() {
    setTitle("");
    setDescription("");
    setCategory("");
    setTags("");
    setReminderDate("");
    setReminderTime("");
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
    setReminderDate("");
    setReminderTime("");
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
    onGetNoteVersions: getNoteVersions,
    onRestoreNoteVersion: restoreNoteVersion,
  };
  function renderPage() {
    switch (activePage) {
      case "Admin":
        return isAdmin ? <AdminDashboard /> : <Dashboard {...pageProps} />;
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
      case "Admin":
        return "Admin Panel";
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
        <nav className="landing-navbar">
          <div className="landing-brand">
            <span className="landing-brand-icon">✦</span>
            Smart Notes
          </div>

          <div className="landing-nav-links">
            <a href="#features">Features</a>
            <a href="#how-it-works">How It Works</a>
            <a href="#about">About</a>
          </div>

          <button
            className="landing-nav-button"
            onClick={() => setAuthPage("login")}
          >
            Open App
          </button>
        </nav>

        <section className="landing-hero">
          <div className="landing-hero-content">
            <span className="landing-eyebrow">
              YOUR PERSONAL PRODUCTIVITY SPACE
            </span>

            <h1>
              Your thoughts,
              <span> beautifully organized.</span>
            </h1>

            <p>
              Capture ideas, organize your notes, and stay productive with your
              own intelligent workspace.
            </p>

            <div className="landing-hero-buttons">
              <button
                className="landing-primary-button"
                onClick={() => setAuthPage("register")}
              >
                Sign Up Free
              </button>

              <button
                className="landing-secondary-button"
                onClick={() => setAuthPage("login")}
              >
                Open App
              </button>
            </div>

            <div className="landing-trust-text">
              Simple notes. Smarter organization. Better productivity.
            </div>
          </div>

          <div className="landing-preview">
            <div className="landing-preview-header">
              <span>✦ Smart Notes</span>
              <span className="landing-preview-status">● Workspace</span>
            </div>

            <div className="landing-preview-body">
              <div className="landing-preview-sidebar">
                <span>◈ Dashboard</span>
                <span>▤ All Notes</span>
                <span>♡ Favorites</span>
                <span>▣ Folders</span>
              </div>

              <div className="landing-preview-notes">
                <h3>Good morning!</h3>
                <p>Your ideas, all in one place.</p>

                <div className="landing-preview-grid">
                  <div className="preview-note preview-note-green">
                    <strong>Daily Goals</strong>
                    <p>Plan your priorities and stay focused.</p>
                  </div>

                  <div className="preview-note preview-note-yellow">
                    <strong>My Ideas</strong>
                    <p>Collect creative thoughts and inspiration.</p>
                  </div>

                  <div className="preview-note preview-note-pink">
                    <strong>Meeting Notes</strong>
                    <p>Keep important discussions organized.</p>
                  </div>

                  <div className="preview-note preview-note-blue">
                    <strong>Quick Reminders</strong>
                    <p>Remember what matters most.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="landing-features" id="features">
          <span className="landing-eyebrow">POWERFUL FEATURES</span>

          <h2>Everything you need to stay organized</h2>

          <p className="landing-section-description">
            One intelligent workspace for your ideas, productivity and daily
            tasks.
          </p>

          <div className="landing-feature-grid">
            <div className="landing-feature-card">
              <span>📝</span>
              <h3>Easy Note Taking</h3>
              <p>
                Capture your thoughts and important information in one place.
              </p>
            </div>

            <div className="landing-feature-card">
              <span>📁</span>
              <h3>Smart Organization</h3>
              <p>
                Organize notes using folders, categories, tags and favorites.
              </p>
            </div>

            <div className="landing-feature-card">
              <span>🤖</span>
              <h3>AI-Powered Notes</h3>
              <p>Make organizing and managing your ideas smarter with AI.</p>
            </div>

            <div className="landing-feature-card">
              <span>✍️</span>
              <h3>Rich Text Editor</h3>
              <p>Create structured notes and export your notes as PDFs.</p>
            </div>

            <div className="landing-feature-card">
              <span>🔔</span>
              <h3>Smart Reminders</h3>
              <p>Schedule reminders and receive background notifications.</p>
            </div>

            <div className="landing-feature-card">
              <span>🔐</span>
              <h3>Privacy and Recovery</h3>
              <p>Keep private notes protected and recover deleted notes.</p>
            </div>
          </div>
        </section>

        <section className="landing-how-it-works" id="how-it-works">
          <span className="landing-eyebrow">SIMPLE AND SMART</span>

          <h2>How Smart Notes Works</h2>

          <p className="landing-section-description">
            Start organizing your thoughts in just three simple steps.
          </p>

          <div className="landing-steps-grid">
            <div className="landing-step-card">
              <span>01</span>
              <h3>Create Your Notes</h3>
              <p>
                Write down your ideas, thoughts, plans and important
                information.
              </p>
            </div>

            <div className="landing-step-card">
              <span>02</span>
              <h3>Organize Everything</h3>
              <p>
                Use folders, categories, tags and favorites to keep everything
                tidy.
              </p>
            </div>

            <div className="landing-step-card">
              <span>03</span>
              <h3>Stay Productive</h3>
              <p>
                Set reminders, manage your tasks and access your notes whenever
                needed.
              </p>
            </div>
          </div>

          <button
            className="landing-primary-button"
            onClick={() => setAuthPage("register")}
          >
            Get Started Free
          </button>
        </section>
        <section className="landing-about" id="about">
          <span className="landing-eyebrow">ABOUT SMART NOTES</span>
          <h2>Your ideas deserve a smarter space.</h2>
          <p>
            Smart Notes Organizer helps you capture ideas, organize information,
            manage tasks and stay productive — all in one place.
          </p>
          <button
            className="landing-primary-button"
            onClick={() => setAuthPage("register")}
          >
            Start Organizing for Free
          </button>
        </section>
        <section className="landing-cta">
          <span>READY TO GET ORGANIZED?</span>
          <h2>Make space for your best ideas.</h2>
          <p>
            Start organizing your notes, managing your tasks and making every
            day more productive.
          </p>
          <button
            className="landing-cta-button"
            onClick={() => setAuthPage("register")}
          >
            Create Your Free Account →
          </button>
          <small>Simple, smart and easy to get started.</small>
        </section>

        <footer className="landing-footer">
          Organize better. Think clearer. Stay productive.
        </footer>
      </div>
    );
  }
  return (
    <div className="app">
      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        isAdmin={isAdmin}
      />

      <main className="main-content">
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
            padding: "10px 20px",
          }}
        >
          <button
            className="theme-toggle-button"
            onClick={() => setTheme(theme === "light" ? "dark" : "light")}
          >
            {theme === "light" ? "🌙 Dark Mode" : "☀️ Light Mode"}
          </button>
          <button
            className="enable-reminders-button"
            onClick={async () => {
              try {
                if (!("Notification" in window)) {
                  alert("Your browser does not support notifications.");
                  return;
                }

                if (!currentUser?.id) {
                  alert("Please log in first.");
                  return;
                }

                const permission = await Notification.requestPermission();
                setNotificationPermission(permission);

                if (permission !== "granted") {
                  alert("Notification permission was not granted.");
                  return;
                }

                const registration = await navigator.serviceWorker.ready;

                const keyResponse = await fetch(
                  `${API_BASE_URL}/push/public-key`,
                );
                if (!keyResponse.ok) {
                  throw new Error(
                    "Could not retrieve the push notification key.",
                  );
                }

                const keyData = await keyResponse.json();

                const subscription =
                  (await registration.pushManager.getSubscription()) ||
                  (await registration.pushManager.subscribe({
                    userVisibleOnly: true,
                    applicationServerKey: urlBase64ToUint8Array(
                      keyData.publicKey,
                    ),
                  }));

                const saveResponse = await fetch(
                  `${API_BASE_URL}/push/subscribe`,
                  {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                      userId: currentUser.id,
                      ...subscription.toJSON(),
                    }),
                  },
                );

                if (!saveResponse.ok) {
                  throw new Error("Could not save your push subscription.");
                }

                alert("Background reminders enabled successfully!");
              } catch (error) {
                console.error("Push subscription error:", error);
                alert(
                  "Could not enable background reminders. Please check the console.",
                );
              }
            }}
          >
            Enable Reminders
          </button>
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
            reminderDate={reminderDate}
            setReminderDate={setReminderDate}
            reminderTime={reminderTime}
            setReminderTime={setReminderTime}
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
