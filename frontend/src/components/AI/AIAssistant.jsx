import { useState, useEffect } from "react";
import "./AIAssistant.css";

const AI_API_URL = import.meta.env.VITE_AI_API_URL || "http://localhost:5000";

function AIAssistant({ onApplyOrganization, notes = [] }) {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [aiStatus, setAiStatus] = useState("Checking...");
  const [organization, setOrganization] = useState(null);

  const callAI = async (endpoint, errorMessage, payload = { note }) => {
    if (endpoint !== "/api/ai/test" && !note.trim() && !payload.query?.trim()) {
      setError("Please enter your note or search query first.");
      return;
    }

    setLoading(true);
    setResult("");
    setError("");
    setOrganization(null);

    try {
      const response = await fetch(`${AI_API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        ...(endpoint === "/api/ai/test"
          ? {}
          : { body: JSON.stringify(payload) }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (endpoint === "/api/ai/test") setAiStatus("Offline");
        throw new Error(data.message || errorMessage);
      }

      if (endpoint === "/api/ai/test") {
        setAiStatus("Online");
        setResult(data.message || "AI connection successful.");
      } else if (endpoint === "/api/ai/organize") {
        const generatedOrganization = {
          category: data.category || "",
          tags: Array.isArray(data.tags) ? data.tags.join(", ") : "",
        };

        setOrganization(generatedOrganization);
        setResult(
          `Category: ${generatedOrganization.category}\n\nTags: ${generatedOrganization.tags}`,
        );
      } else if (endpoint === "/api/ai/priority") {
        setResult(
          `Priority: ${data.priority || "Not available"}\n\nReason: ${
            data.reason || "No reason provided."
          }`,
        );
      } else if (endpoint === "/api/ai/extract-tasks") {
        setResult(
          Array.isArray(data.tasks) && data.tasks.length
            ? data.tasks
                .map(
                  (task, index) =>
                    `${index + 1}. ${task.task}\nDeadline: ${
                      task.deadline || "Not specified"
                    }\nPriority: ${task.priority || "Not specified"}`,
                )
                .join("\n\n")
            : "No action items found.",
        );
      } else if (endpoint === "/api/ai/reminders") {
        setResult(
          `Should remind: ${data.shouldRemind ? "Yes" : "No"}\nSuggested date: ${
            data.suggestedDate || "Not specified"
          }\nSuggested time: ${
            data.suggestedTime || "Not specified"
          }\nReason: ${data.reason || "No reason provided."}`,
        );
      } else if (
        endpoint === "/api/ai/smart-search" ||
        endpoint === "/api/ai/duplicates"
      ) {
        const items =
          endpoint === "/api/ai/smart-search" ? data.matches : data.duplicates;

        const heading =
          endpoint === "/api/ai/smart-search"
            ? "Matching Notes"
            : "Similar Notes";

        const formatted = Array.isArray(items)
          ? items.map((item) => {
              const matchedNote = notes.find(
                (n) => String(n.id) === String(item.id),
              );

              return `• ${matchedNote?.title || `Note ID: ${item.id}`}\nReason: ${
                item.reason || "No reason provided."
              }`;
            })
          : [];

        setResult(
          formatted.length
            ? `${heading}\n\n${formatted.join("\n\n")}`
            : `No ${endpoint.includes("duplicates") ? "similar notes" : "matching notes"} found.`,
        );
      } else {
        setResult(
          data.summary ||
            data.improvedText ||
            data.title ||
            data.keyPoints ||
            data.message ||
            "No result returned.",
        );
      }
    } catch (err) {
      if (endpoint === "/api/ai/test") setAiStatus("Offline");
      setError(err.message || errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;

    const checkAIConnection = async () => {
      try {
        const response = await fetch(`${AI_API_URL}/api/ai/test`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "AI connection failed.");
        }

        if (!cancelled) setAiStatus("Online");
      } catch {
        if (!cancelled) setAiStatus("Offline");
      }
    };

    checkAIConnection();

    return () => {
      cancelled = true;
    };
  }, []);

  const applyOrganization = () => {
    if (organization && onApplyOrganization) {
      onApplyOrganization(organization);
    }
  };

  return (
    <div className="ai-assistant">
      <div className="ai-chat-header">
        <div className="ai-chat-profile">
          <div className="ai-assistant-icon">✦</div>
          <div>
            <h2>SmartNotes AI</h2>
            <p>
              <span
                className={`ai-online-dot ${
                  aiStatus === "Offline" ? "offline" : ""
                }`}
              ></span>
              {aiStatus === "Checking..."
                ? "Checking..."
                : `${aiStatus} Assistant`}
            </p>
          </div>
        </div>

        <button
          className="ai-powered-label"
          type="button"
          onClick={() => callAI("/api/ai/test", "Unable to connect to AI.", {})}
          disabled={loading}
        >
          {loading ? "CHECKING..." : "GROQ AI"}
        </button>
      </div>

      <div className="ai-assistant-content">
        <div className="ai-welcome-message">
          <div className="ai-message-icon">✦</div>
          <div>
            <strong>Hello! How can I help?</strong>
            <p>
              Enter a note or search query. I can summarize, improve, organize,
              prioritize, find tasks, suggest reminders, search notes, and
              detect duplicates.
            </p>
          </div>
        </div>

        <div className="ai-summarize-section">
          <h3>What would you like me to do?</h3>

          <textarea
            className="ai-note-input"
            placeholder="Paste your note here, or enter a natural-language search query..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={5}
          />

          <div className="ai-action-buttons">
            <button
              className="ai-summarize-button"
              onClick={() =>
                callAI("/api/ai/summarize", "Unable to summarize note.")
              }
              disabled={loading}
            >
              Summarize Note
            </button>

            <button
              className="ai-improve-button"
              onClick={() =>
                callAI("/api/ai/improve", "Unable to improve writing.")
              }
              disabled={loading}
            >
              Improve Writing
            </button>

            <button
              className="ai-title-button"
              onClick={() =>
                callAI("/api/ai/generate-title", "Unable to generate a title.")
              }
              disabled={loading}
            >
              Generate Note Title
            </button>

            <button
              className="ai-keypoints-button"
              onClick={() =>
                callAI("/api/ai/key-points", "Unable to extract key points.")
              }
              disabled={loading}
            >
              Extract Key Points
            </button>

            <button
              className="ai-organize-button"
              onClick={() =>
                callAI("/api/ai/organize", "Unable to organize note.")
              }
              disabled={loading}
            >
              Organize Note
            </button>

            <button
              className="ai-summarize-button"
              onClick={() =>
                callAI("/api/ai/priority", "Unable to detect priority.")
              }
              disabled={loading}
            >
              Detect Priority
            </button>

            <button
              className="ai-keypoints-button"
              onClick={() =>
                callAI("/api/ai/extract-tasks", "Unable to extract tasks.")
              }
              disabled={loading}
            >
              Extract Tasks
            </button>

            <button
              className="ai-title-button"
              onClick={() =>
                callAI("/api/ai/reminders", "Unable to suggest reminders.")
              }
              disabled={loading}
            >
              Suggest Reminders
            </button>

            <button
              className="ai-improve-button"
              onClick={() =>
                callAI("/api/ai/smart-search", "Unable to search notes.", {
                  query: note,
                  notes,
                })
              }
              disabled={loading}
            >
              Smart Search
            </button>

            <button
              className="ai-organize-button"
              onClick={() =>
                callAI("/api/ai/duplicates", "Unable to detect duplicates.", {
                  note,
                  notes,
                })
              }
              disabled={loading}
            >
              Detect Duplicates
            </button>
          </div>

          {loading && <p className="ai-loading">AI is thinking...</p>}
        </div>

        {result && (
          <div className="ai-result">
            <strong>✦ AI Result</strong>
            <p style={{ whiteSpace: "pre-wrap" }}>{result}</p>

            {organization && (
              <button
                type="button"
                className="ai-organize-button"
                onClick={applyOrganization}
                disabled={!onApplyOrganization}
              >
                Apply Category and Tags to Note
              </button>
            )}
          </div>
        )}

        {error && <div className="ai-error">{error}</div>}
      </div>
    </div>
  );
}

export default AIAssistant;
