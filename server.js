
import express from "express";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({ status: "NOVA AI Online" });
});

app.post("/api/chat", async (req, res) => {
  try {
    const message = req.body.message;

    if (!message) {
      return res.status(400).json({
        error: "Message is required"
      });
    }

    if (!process.env.AI_API_KEY) {
      return res.status(503).json({
        error: "AI API is not configured"
      });
    }

    const response = await fetch(
      process.env.AI_API_URL ||
      "https://api.openai.com/v1/chat/completions",
      {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${process.env.AI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: process.env.AI_MODEL || "gpt-4o-mini",
          messages: [
            {
              role: "user",
              content: message
            }
          ]
        })
      }
    );

    const data = await response.json();

    if (!response.ok) {
      return res.status(502).json({
        error: "AI service request failed"
      });
    }

    res.json({
      reply: data.choices[0].message.content
    });

  } catch (error) {
    res.status(500).json({
      error: "Server error"
    });
  }
});

app.listen(process.env.PORT || 3000);
