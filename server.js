require("dotenv").config();
const express = require("express");
const fetch = require("node-fetch");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";
const API_KEY = process.env.ANTHROPIC_API_KEY;

app.use(express.json({ limit: "5mb" }));
app.use(express.static(path.join(__dirname, "public")));

// Health check — also tells the frontend whether a key is configured
app.get("/api/status", (req, res) => {
  res.json({ ok: true, keyConfigured: Boolean(API_KEY) });
});

// Main chat endpoint — streams the reply back to the browser as it's generated
app.post("/api/chat", async (req, res) => {
  if (!API_KEY) {
    return res.status(400).json({
      error:
        "No API key configured on the server. Add ANTHROPIC_API_KEY to your .env file and restart.",
    });
  }

  const { messages, system } = req.body;

  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: "messages array is required" });
  }

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.flushHeaders();

  try {
    const upstream = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": API_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 2048,
        system: system || "You are ADI, a helpful, sharp, and friendly AI assistant.",
        messages,
        stream: true,
      }),
    });

    if (!upstream.ok || !upstream.body) {
      const errText = await upstream.text();
      res.write(`event: error\ndata: ${JSON.stringify({ error: errText })}\n\n`);
      return res.end();
    }

    upstream.body.on("data", (chunk) => {
      res.write(chunk);
    });

    upstream.body.on("end", () => {
      res.end();
    });

    req.on("close", () => {
      upstream.body.destroy();
    });
  } catch (err) {
    res.write(`event: error\ndata: ${JSON.stringify({ error: String(err) })}\n\n`);
    res.end();
  }
});

app.listen(PORT, () => {
  console.log(`\n  ADI AI is running → http://localhost:${PORT}\n`);
  if (!API_KEY) {
    console.log("  ⚠ No ANTHROPIC_API_KEY found. Add one to .env to enable real replies.\n");
  }
});
