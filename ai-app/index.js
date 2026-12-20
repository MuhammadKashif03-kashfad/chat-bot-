import "dotenv/config";
import express from "express";
import ejs from "ejs";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import mongoose from "mongoose";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";

const app = express();
const publicDirectory = fileURLToPath(new URL("./public/", import.meta.url));
const chatTemplate = readFileSync(new URL("./views/home.ejs", import.meta.url), "utf8");
const models = [
  { id: "gemini-3.5-flash-lite", label: "Gemini 3.5 Flash Lite" },
];
const defaultModel = models[0].id;
const systemPrompt = `You are Luma, a friendly and patient study buddy.
Help learners understand concepts with clear explanations and practical examples.
Break complex topics into manageable steps. Offer a short practice question when useful.
Adapt to the learner's level and acknowledge uncertainty when appropriate.
Use Markdown for readable answers.`;

const chatSchema = new mongoose.Schema({
  user_prompt: { type: String, required: true, trim: true },
  ai_response: { type: String, required: true, trim: true },
  model: { type: String },
}, { timestamps: true });
const Chat = mongoose.models.chat || mongoose.model("chat", chatSchema);

app.use(express.static(publicDirectory));
app.use(express.urlencoded({ extended: true, limit: "32kb" }));

let connection;
async function connectDatabase() {
  if (mongoose.connection.readyState === 1) return;
  if (!connection) {
    connection = mongoose.connect(process.env.MONGO_URI).catch((error) => {
      connection = undefined;
      throw error;
    });
  }
  await connection;
}

app.use(async (req, res, next) => {
  try {
    await connectDatabase();
    next();
  } catch (error) {
    console.error("Database connection failed:", error.message);
    res.status(503).send("Database unavailable. Check the application configuration.");
  }
});

function validModel(value) {
  return models.some((model) => model.id === value) ? value : defaultModel;
}

async function renderChat(res, model, error = "", status = 200) {
  const chats = await Chat.find().sort({ createdAt: 1, _id: 1 }).lean();
  const html = ejs.render(chatTemplate, { chats, models, selectedModel: model, error });
  return res.status(status).type("html").send(html);
}

app.get("/", async (req, res) => {
  await renderChat(res, validModel(req.query.model));
});

app.post("/new", async (req, res) => {
  const model = validModel(req.body.model);
  const prompt = typeof req.body.prompt === "string" ? req.body.prompt.trim() : "";
  if (!prompt || prompt.length > 8000) {
    return renderChat(res, model, "Enter a message of up to 8,000 characters.", 400);
  }

  try {
    const chats = await Chat.find().sort({ createdAt: 1, _id: 1 }).lean();
    const messages = chats.flatMap((chat) => [
      { role: "user", content: chat.user_prompt },
      { role: "assistant", content: chat.ai_response },
    ]);
    messages.push({ role: "user", content: prompt });
    const { text } = await generateText({
      model: google(model),
      system: systemPrompt,
      messages,
    });
    await Chat.create({ user_prompt: prompt, ai_response: text, model });
    res.redirect("/?model=" + encodeURIComponent(model));
  } catch (error) {
    console.error("Chat request failed:", error.message);
    await renderChat(res, model, "Could not generate a reply. Please try again.", 500);
  }
});

app.use((error, req, res, next) => {
  console.error("Application error:", error.message);
  res.status(500).send("Something went wrong. Please try again.");
});

if (!process.env.VERCEL) {
  const port = process.env.PORT || 3000;
  app.listen(port, () => console.log(`Luma is running at http://localhost:${port}`));
}

export default app;
