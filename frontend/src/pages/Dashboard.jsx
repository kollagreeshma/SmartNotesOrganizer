import { useState } from "react";
import NotesList from "../components/NotesList";
import AIAssistant from "../components/AI/AIAssistant";

function Dashboard({
  notes,
  allNotes = [],
  onToggleFavorite,
  onEdit,
  onArchive,
  onRestore,
  onDelete,
  onPermanentDelete,
  onApplyOrganization,
}) {
  const [showAI, setShowAI] = useState(false);

  return (
    <>
      <section className="recent-notes">
        <div className="recent-notes-header">
          <div>
            <h2>Recent Notes</h2>
            <p>Quickly access and manage your latest notes.</p>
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
          />
        </div>
      </section>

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
    </>
  );
}

export default Dashboard;
