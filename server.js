const express = require("express");
const cors = require("cors");
const { GoogleGenerativeAI } = require("@google/generative-ai");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// The systemInstruction is the "Brain" that prevents repetition
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
  systemInstruction: "You are a direct and concise assistant. Do not repeat the user's input. Provide exact information. Keep responses short enough for comfortable text-to-speech reading.",
});

// We store the chat session here (Optional: reset this to clear memory)
let chatSession = model.startChat({
  history: [],
});

app.post("/api/ai", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: "No message provided" });
    }

    const result = await chatSession.sendMessage(message);
    const response = await result.response;
    const text = response.text();

    res.json({ reply: text });
  } catch (error) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ reply: "I'm having trouble thinking right now." });
  }
});

app.listen(3000, () => console.log("🚀 Server running on http://localhost:3000"));