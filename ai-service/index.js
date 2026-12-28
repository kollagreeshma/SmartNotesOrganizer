const express = require("express");
const net = require("net");
const cors = require("cors");
require("dotenv").config();
const { GoogleGenAI } = require("@google/genai");
const app = express();
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  }),
);
app.use(express.json());
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});
// Home route
app.get("/", (req, res) => {
  res.json({
    message: "Smart Notes AI Service is running!",
  });
});
// Test Gemini connection
app.post("/api/ai/test", async (req, res) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: "Say hello to Smart Notes Organizer in one short sentence.",
    });

    res.json({
      success: true,
      message: response.text,
    });
  } catch (error) {
    console.error("Gemini API error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to connect to Gemini AI.",
    });
  }
});

// Summarize a note
app.post("/api/ai/summarize", async (req, res) => {
  try {
    const { note } = req.body;

    if (!note || !note.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide note content.",
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Summarize the following note in simple, clear language. Keep the important information:

${note}`,
    });

    res.json({
      success: true,
      summary: response.text,
    });
  } catch (error) {
    console.error("Summary error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to summarize the note.",
    });
  }
});

// Improve writing using Gemini
app.post("/api/ai/improve", async (req, res) => {
  try {
    const { note } = req.body;

    if (!note || !note.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide note content.",
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Improve the grammar, spelling, clarity, and sentence structure of the following note. Preserve its original meaning and important information. Return only the improved note:

${note}`,
    });

    res.json({
      success: true,
      improvedText: response.text,
    });
  } catch (error) {
    console.error("Improve writing error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to improve the note.",
    });
  }
});
// Generate a title for a note using Gemini
app.post("/api/ai/generate-title", async (req, res) => {
  try {
    const { note } = req.body;

    if (!note || !note.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide note content.",
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Generate one short, meaningful title for the following note. Return only the title without quotation marks:

${note}`,
    });

    res.json({
      success: true,
      title: response.text.trim(),
    });
  } catch (error) {
    console.error("Title generation error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to generate a note title.",
    });
  }
});
// Extract key points from a note using Gemini
app.post("/api/ai/key-points", async (req, res) => {
  try {
    const { note } = req.body;

    if (!note || !note.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide note content.",
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: `Extract the 5 to 7 most important key points from the following note.
Present them as a clear bullet-point list.
Keep the points short and preserve important information:

${note}`,
    });

    res.json({
      success: true,
      keyPoints: response.text.trim(),
    });
  } catch (error) {
    console.error("Key points extraction error:", error.message);

    res.status(500).json({
      success: false,
      message: "Unable to extract key points.",
    });
  }
});
// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`AI Service running at http://localhost:${PORT}`);
});
app.get("/api/db-connection-test", (req, res) => {
  const socket = net.createConnection({
    host: "gateway01.ap-northeast-1.prod.aws.tidbcloud.com",
    port: 4000,
    timeout: 10000,
  });

  socket.on("connect", () => {
    socket.destroy();
    res.json({ connected: true, message: "TCP connection to TiDB succeeded." });
  });

  socket.on("timeout", () => {
    socket.destroy();
    res
      .status(504)
      .json({ connected: false, message: "Connection timed out." });
  });

  socket.on("error", (error) => {
    res
      .status(500)
      .json({ connected: false, message: error.code || "Connection failed." });
  });
});
