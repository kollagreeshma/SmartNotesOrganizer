const express = require("express");
const cors = require("cors");
require("dotenv").config();
const Groq = require("groq-sdk");

const app = express();

app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  }),
);

app.use(express.json({ limit: "2mb" }));

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const MODEL = "openai/gpt-oss-20b";

// Common AI function
async function generateAIResponse(prompt) {
  const response = await groq.chat.completions.create({
    model: MODEL,
    messages: [{ role: "user", content: prompt }],
  });

  return response.choices[0].message.content;
}

// Parse AI-generated JSON safely
function parseAIJson(result) {
  const cleaned = result
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();

  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");

  if (start === -1 || end === -1) {
    throw new Error("Invalid AI JSON response.");
  }

  return JSON.parse(cleaned.substring(start, end + 1));
}

// Validate note content
function validNote(note) {
  return typeof note === "string" && note.trim().length > 0;
}

// Home route
app.get("/", (req, res) => {
  res.send("Smart Notes Organizer AI Service is running!");
});

// AI connection test
app.post("/api/ai/test", async (req, res) => {
  try {
    const result = await generateAIResponse(
      "Reply with: AI connection successful!",
    );

    res.json({ success: true, message: result });
  } catch (error) {
    console.error("AI test error:", error.message);
    res.status(500).json({
      success: false,
      message: "AI connection failed.",
    });
  }
});

// Summarize note
app.post("/api/ai/summarize", async (req, res) => {
  try {
    const { note } = req.body;

    if (!validNote(note)) {
      return res.status(400).json({
        success: false,
        message: "Please provide note content.",
      });
    }

    const result = await generateAIResponse(
      `Summarize this note clearly and concisely:\n\n${note}`,
    );

    res.json({ success: true, summary: result });
  } catch (error) {
    console.error("Summarize error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to summarize note.",
    });
  }
});

// Improve note writing
app.post("/api/ai/improve", async (req, res) => {
  try {
    const { note } = req.body;

    if (!validNote(note)) {
      return res.status(400).json({
        success: false,
        message: "Please provide note content.",
      });
    }

    const result = await generateAIResponse(
      `Improve the grammar, clarity, and readability of this note while preserving its meaning:\n\n${note}`,
    );

    res.json({ success: true, improvedText: result });
  } catch (error) {
    console.error("Improve error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to improve note.",
    });
  }
});

// Generate note title
app.post("/api/ai/generate-title", async (req, res) => {
  try {
    const { note } = req.body;

    if (!validNote(note)) {
      return res.status(400).json({
        success: false,
        message: "Please provide note content.",
      });
    }

    const result = await generateAIResponse(
      `Generate one short, meaningful title for this note. Return only the title:\n\n${note}`,
    );

    res.json({ success: true, title: result.trim() });
  } catch (error) {
    console.error("Title error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to generate title.",
    });
  }
});

// Extract key points
app.post("/api/ai/key-points", async (req, res) => {
  try {
    const { note } = req.body;

    if (!validNote(note)) {
      return res.status(400).json({
        success: false,
        message: "Please provide note content.",
      });
    }

    const result = await generateAIResponse(
      `Extract the most important key points from this note as a clear bullet list:\n\n${note}`,
    );

    res.json({ success: true, keyPoints: result });
  } catch (error) {
    console.error("Key points error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to extract key points.",
    });
  }
});

// AI note organization
app.post("/api/ai/organize", async (req, res) => {
  try {
    const { note } = req.body;

    if (!validNote(note)) {
      return res.status(400).json({
        success: false,
        message: "Please provide note content.",
      });
    }

    const result = await generateAIResponse(`
Analyze this note and suggest one category and five relevant tags.

Return only valid JSON:
{
  "category": "Category name",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"]
}

Note:
${note}
`);

    const suggestions = parseAIJson(result);

    if (
      typeof suggestions.category !== "string" ||
      !Array.isArray(suggestions.tags) ||
      !suggestions.tags.every((tag) => typeof tag === "string")
    ) {
      throw new Error("Invalid organization response.");
    }

    res.json({
      success: true,
      category: suggestions.category,
      tags: suggestions.tags,
    });
  } catch (error) {
    console.error("Organization error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to organize the note.",
    });
  }
});

// NEW 1: AI Priority Detection
app.post("/api/ai/priority", async (req, res) => {
  try {
    const { note } = req.body;

    if (!validNote(note)) {
      return res.status(400).json({
        success: false,
        message: "Please provide note content.",
      });
    }

    const result = await generateAIResponse(`
Analyze the importance and urgency of this note.

Choose exactly one priority: High, Medium, or Low.
Explain the reason briefly.

Return only JSON:
{
  "priority": "High",
  "reason": "Reason for this priority"
}

Note:
${note}
`);

    const data = parseAIJson(result);
    const priority = ["High", "Medium", "Low"].find(
      (item) => item.toLowerCase() === String(data.priority).toLowerCase(),
    );

    if (!priority || typeof data.reason !== "string") {
      throw new Error("Invalid priority response.");
    }

    res.json({
      success: true,
      priority,
      reason: data.reason,
    });
  } catch (error) {
    console.error("Priority error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to detect note priority.",
    });
  }
});

// NEW 2: AI Smart Search
app.post("/api/ai/smart-search", async (req, res) => {
  try {
    const { query, notes } = req.body;

    if (!validNote(query) || !Array.isArray(notes)) {
      return res.status(400).json({
        success: false,
        message: "Please provide a search query and notes array.",
      });
    }

    if (notes.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Please search within 100 notes at a time.",
      });
    }

    const safeNotes = notes
      .filter((n) => n && n.id !== undefined)
      .map((n) => ({
        id: n.id,
        title: String(n.title || ""),
        description: String(n.description || ""),
        category: String(n.category || ""),
        tags: String(n.tags || ""),
      }));

    const result = await generateAIResponse(`
Find notes that match the user's meaning, not just exact words.

User search:
${query}

Available notes:
${JSON.stringify(safeNotes)}

Return only JSON:
{
  "matches": [
    {
      "id": 1,
      "reason": "Why this note matches"
    }
  ]
}

Only return IDs that exist in the provided notes.
Return an empty matches array if nothing is relevant.
`);

    const data = parseAIJson(result);
    const validIds = new Set(safeNotes.map((n) => String(n.id)));

    const matches = Array.isArray(data.matches)
      ? data.matches
          .filter(
            (m) =>
              m && validIds.has(String(m.id)) && typeof m.reason === "string",
          )
          .slice(0, 20)
      : [];

    res.json({ success: true, matches });
  } catch (error) {
    console.error("Smart search error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to search notes.",
    });
  }
});

// NEW 3: AI Task Extraction
app.post("/api/ai/extract-tasks", async (req, res) => {
  try {
    const { note } = req.body;

    if (!validNote(note)) {
      return res.status(400).json({
        success: false,
        message: "Please provide note content.",
      });
    }

    const result = await generateAIResponse(`
Extract actionable tasks from this note.

Do not invent tasks that are not supported by the note.
If there are no tasks, return an empty array.

Return only JSON:
{
  "tasks": [
    {
      "task": "Task description",
      "deadline": null,
      "priority": "Medium"
    }
  ]
}

Use a deadline only when the note provides enough information.
Priority must be High, Medium, or Low.

Note:
${note}
`);

    const data = parseAIJson(result);

    if (!Array.isArray(data.tasks)) {
      throw new Error("Invalid task response.");
    }

    const tasks = data.tasks
      .filter((task) => task && typeof task.task === "string")
      .map((task) => ({
        task: task.task,
        deadline: task.deadline || null,
        priority: ["High", "Medium", "Low"].includes(task.priority)
          ? task.priority
          : "Medium",
      }));

    res.json({ success: true, tasks });
  } catch (error) {
    console.error("Task extraction error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to extract tasks.",
    });
  }
});

// NEW 4: AI Reminder Suggestions
app.post("/api/ai/reminders", async (req, res) => {
  try {
    const { note, currentDate } = req.body;

    if (!validNote(note)) {
      return res.status(400).json({
        success: false,
        message: "Please provide note content.",
      });
    }

    const referenceDate =
      typeof currentDate === "string" ? currentDate : new Date().toISOString();

    const result = await generateAIResponse(`
Analyze this note and suggest whether a reminder would be useful.

Current date and time:
${referenceDate}

Do not invent a specific date or time if the note does not provide enough information.
If no clear reminder date can be determined, use null.

Return only JSON:
{
  "shouldRemind": true,
  "suggestedDate": null,
  "suggestedTime": null,
  "reason": "Explanation of the reminder suggestion"
}

Use ISO date format YYYY-MM-DD for suggestedDate.
Use 24-hour HH:mm format for suggestedTime.

Note:
${note}
`);

    const data = parseAIJson(result);

    res.json({
      success: true,
      shouldRemind: Boolean(data.shouldRemind),
      suggestedDate:
        typeof data.suggestedDate === "string" ? data.suggestedDate : null,
      suggestedTime:
        typeof data.suggestedTime === "string" ? data.suggestedTime : null,
      reason: String(data.reason || ""),
    });
  } catch (error) {
    console.error("Reminder error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to suggest reminders.",
    });
  }
});

// NEW 5: AI Duplicate Detection
app.post("/api/ai/duplicates", async (req, res) => {
  try {
    const { note, notes } = req.body;

    if (!validNote(note) || !Array.isArray(notes)) {
      return res.status(400).json({
        success: false,
        message: "Please provide note content and existing notes.",
      });
    }

    if (notes.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Please check up to 100 notes at a time.",
      });
    }

    const safeNotes = notes
      .filter((n) => n && n.id !== undefined)
      .map((n) => ({
        id: n.id,
        title: String(n.title || ""),
        description: String(n.description || ""),
      }));

    const result = await generateAIResponse(`
Compare the new note with the existing notes.
Find notes with substantially similar meaning or content.
Do not mark notes as duplicates just because they share a topic.

New note:
${note}

Existing notes:
${JSON.stringify(safeNotes)}

Return only JSON:
{
  "duplicates": [
    {
      "id": 1,
      "reason": "Why the notes are similar"
    }
  ]
}

Only use IDs from the existing notes.
Return an empty array if no duplicates are found.
`);

    const data = parseAIJson(result);
    const validIds = new Set(safeNotes.map((n) => String(n.id)));

    const duplicates = Array.isArray(data.duplicates)
      ? data.duplicates
          .filter(
            (item) =>
              item &&
              validIds.has(String(item.id)) &&
              typeof item.reason === "string",
          )
          .slice(0, 20)
      : [];

    res.json({ success: true, duplicates });
  } catch (error) {
    console.error("Duplicate detection error:", error.message);
    res.status(500).json({
      success: false,
      message: "Unable to detect duplicate notes.",
    });
  }
});

// Display registered routes
console.log("Registered AI routes:");
app.router.stack.forEach((layer) => {
  if (layer.route) {
    console.log(
      Object.keys(layer.route.methods).join(",").toUpperCase(),
      layer.route.path,
    );
  }
});

// Start server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`AI Service running on port ${PORT}`);
});
