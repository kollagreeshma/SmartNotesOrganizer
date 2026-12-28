import { useState, useEffect } from "react";
import "./AIAssistant.css";

const AI_API_URL = import.meta.env.VITE_AI_API_URL || "http://localhost:5000";

function AIAssistant() {
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [aiStatus, setAiStatus] = useState("Checking...");

  // Call Gemini AI
  const callAI = async (endpoint, resultField, errorMessage) => {
    if (endpoint !== "/api/ai/test" && !note.trim()) {
      setError("Please enter your note first.");
      return;
    }

    setLoading(true);
    setResult("");
    setError("");

    try {
      const response = await fetch(`${AI_API_URL}${endpoint}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        ...(endpoint === "/api/ai/test"
          ? {}
          : { body: JSON.stringify({ note }) }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (endpoint === "/api/ai/test") {
          setAiStatus("Offline");
        }

        throw new Error(data.message || errorMessage);
      }

      if (endpoint === "/api/ai/test") {
        setAiStatus("Online");
      }

      setResult(data[resultField]);
    } catch (err) {
      if (endpoint === "/api/ai/test") {
        setAiStatus("Offline");
      }

      setError(err.message || errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Automatically check Gemini when the assistant opens
  useEffect(() => {
    let cancelled = false;

    const checkGeminiConnection = async () => {
      try {
        const response = await fetch(`${AI_API_URL}/api/ai/test`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Gemini connection failed.");
        }

        if (!cancelled) {
          setAiStatus("Online");
        }
      } catch {
        if (!cancelled) {
          setAiStatus("Offline");
        }
      }
    };

    checkGeminiConnection();

    return () => {
      cancelled = true;
    };
  }, []);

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
          onClick={() =>
            callAI("/api/ai/test", "message", "Unable to connect to Gemini AI.")
          }
          disabled={loading}
        >
          {loading ? "CHECKING..." : "GEMINI AI"}
        </button>
      </div>

      <div className="ai-assistant-content">
        <div className="ai-welcome-message">
          <div className="ai-message-icon">✦</div>

          <div>
            <strong>Hello! How can I help?</strong>
            <p>
              Paste your notes below. I can summarize, improve, generate titles,
              and extract important points.
            </p>
          </div>
        </div>

        <div className="ai-summarize-section">
          <h3>What would you like me to do?</h3>

          <textarea
            className="ai-note-input"
            placeholder="Paste or type your note here..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            rows={5}
          />

          <div className="ai-action-buttons">
            <button
              className="ai-summarize-button"
              onClick={() =>
                callAI(
                  "/api/ai/summarize",
                  "summary",
                  "Unable to summarize note.",
                )
              }
              disabled={loading}
            >
              Summarize Note
            </button>

            <button
              className="ai-improve-button"
              onClick={() =>
                callAI(
                  "/api/ai/improve",
                  "improvedText",
                  "Unable to improve writing.",
                )
              }
              disabled={loading}
            >
              Improve Writing
            </button>

            <button
              className="ai-title-button"
              onClick={() =>
                callAI(
                  "/api/ai/generate-title",
                  "title",
                  "Unable to generate a title.",
                )
              }
              disabled={loading}
            >
              Generate Note Title
            </button>

            <button
              className="ai-keypoints-button"
              onClick={() =>
                callAI(
                  "/api/ai/key-points",
                  "keyPoints",
                  "Unable to extract key points.",
                )
              }
              disabled={loading}
            >
              Extract Key Points
            </button>
          </div>

          {loading && <p className="ai-loading">AI is thinking...</p>}
        </div>

        {result && (
          <div className="ai-result">
            <strong>✦ Gemini Result</strong>
            <p>{result}</p>
          </div>
        )}

        {error && <div className="ai-error">{error}</div>}
      </div>
    </div>
  );
}

export default AIAssistant;
