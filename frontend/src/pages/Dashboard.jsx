import { useState } from "react";
import NotesList from "../components/NotesList";
import AIAssistant from "../components/AI/AIAssistant";
import { exportNotesAsPDF, exportNotesAsTXT } from "../utils/exportNotes";
function Dashboard({
  notes,
  allNotes = [],
  onToggleFavorite,
  onEdit,
  onArchive,
  onRestore,
  onDelete,
  onPermanentDelete,
  onGetNoteVersions,
  onRestoreNoteVersion,
  onApplyOrganization,
}) {
  const [showAI, setShowAI] = useState(false);
  const upcomingReminders = allNotes
    .filter((note) => note.reminderDate && note.reminderTime)
    .filter((note) => {
      const reminderDateTime = new Date(
        `${note.reminderDate}T${note.reminderTime}`,
      );
      return reminderDateTime >= new Date();
    })
    .sort(
      (a, b) =>
        new Date(`${a.reminderDate}T${a.reminderTime}`) -
        new Date(`${b.reminderDate}T${b.reminderTime}`),
    );
  return (
    <div className="dashboard-content-layout">
      <div className="dashboard-main-column">
        <section className="recent-notes">
          <div className="recent-notes-header">
            <div>
              <h2>Recent Notes</h2>
              <p>Quickly access and manage your latest notes.</p>
            </div>

            <div className="export-buttons">
              <button type="button" onClick={() => exportNotesAsPDF(allNotes)}>
                📄 Export PDF
              </button>

              <button type="button" onClick={() => exportNotesAsTXT(allNotes)}>
                📝 Export TXT
              </button>
            </div>
          </div>

          <div className="recent-notes-content">
            <NotesList
              notes={notes}
              onToggleFavorite={onToggleFavorite}
              onEdit={onEdit}
              onArchive={onArchive}
              onRestore={onRestore}
              onDelete={onDelete}
              onPermanentDelete={onPermanentDelete}
              onGetNoteVersions={onGetNoteVersions}
              onRestoreNoteVersion={onRestoreNoteVersion}
            />
          </div>
        </section>
      </div>

      <aside className="dashboard-reminders-panel">
        <h2>Upcoming Reminders</h2>
        <p className="reminders-subtitle">Keep track of what matters.</p>

        {upcomingReminders.length === 0 ? (
          <div className="reminders-empty-state">
            <span>🔔</span>
            <h3>No scheduled reminders</h3>
            <p>Your upcoming reminders will appear here.</p>
          </div>
        ) : (
          <div className="reminders-list">
            {upcomingReminders.map((note) => (
              <div className="reminder-item" key={note.id}>
                <h3>{note.title}</h3>
                <p>📅 {note.reminderDate}</p>
                <p>🕒 {note.reminderTime}</p>
              </div>
            ))}
          </div>
        )}
      </aside>

      <button
        className="ai-floating-button"
        type="button"
        onClick={() => setShowAI(!showAI)}
        title="AI Assistant"
      >
        ✦
      </button>

      {showAI && (
        <div
          className="ai-floating-panel"
          style={{
            position: "fixed",
            right: "30px",
            bottom: "105px",
            zIndex: 99999,
          }}
        >
          <button
            className="ai-floating-close"
            type="button"
            onClick={() => setShowAI(false)}
          >
            ×
          </button>

          <AIAssistant
            onApplyOrganization={onApplyOrganization}
            notes={allNotes}
          />
        </div>
      )}
    </div>
  );
}

export default Dashboard;
