import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import path from "node:path";
import { fileURLToPath } from "node:url";

dotenv.config();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const PORT = process.env.PORT || 3000;
app.use(express.json({ limit: "20kb" }));
app.use(express.static(__dirname));

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;


// Supabase public browser configuration. The anon key is designed for client use;
// access is controlled by Supabase Row Level Security policies. Never expose service-role keys.
app.get("/api/config", (_req, res) => {
  res.json({ supabaseUrl: process.env.SUPABASE_URL || "", supabaseAnonKey: process.env.SUPABASE_ANON_KEY || "" });
});

app.get("/api/health", (_req, res) => res.json({ ok: true, configured: Boolean(ai) }));

app.post("/api/generate", async (req, res) => {
  if (!ai) return res.status(503).json({ error: "Gemini API key is missing. Add GEMINI_API_KEY to your .env file and restart the server." });
  const { topic, platform = "Instagram Reels", duration = 30, tone = "Engaging", language = "English", audience = "" } = req.body || {};
  if (typeof topic !== "string" || !topic.trim()) return res.status(400).json({ error: "Please enter a topic." });
  if (topic.length > 500 || String(audience).length > 160) return res.status(400).json({ error: "Please keep the topic under 500 characters and audience under 160 characters." });

  const seconds = [15, 30, 45, 60].includes(Number(duration)) ? Number(duration) : 30;
  const safePlatform = ["Instagram Reels", "YouTube Shorts", "TikTok"].includes(platform) ? platform : "Instagram Reels";
  const safeTone = ["Engaging", "Funny", "Educational", "Motivational", "Professional", "Storytelling"].includes(tone) ? tone : "Engaging";
  const safeLanguage = ["English", "Telugu-English", "Hindi-English"].includes(language) ? language : "English";
  const prompt = `You are ReelScript AI, an expert short-form video scriptwriter. Create ONE original, specific, useful short-video script. Do not use generic filler or repeat a standard template.\nExact topic: ${topic.trim()}\nPlatform: ${safePlatform}\nTarget duration: ${seconds} seconds\nTone: ${safeTone}\nLanguage: ${safeLanguage}\nTarget audience: ${String(audience).trim() || "general audience"}\n\nRequirements:\n- Make every line directly relevant to the exact topic. Include concrete details, examples, or actionable points that fit it.\n- Make the hook curiosity-driven and specific, not a generic opener.\n- Body should be speakable, natural, and paced for the requested duration.\n- Match the requested language. For Telugu-English, use natural Roman Telugu mixed with English.\n- CTA should fit the topic and platform without sounding spammy.\n- Caption should be distinct from the spoken script.\n- Hashtags: 5 to 8 relevant hashtags, separated by spaces, each starting with #.\n- Return ONLY valid JSON with exactly these string fields: hook, body, cta, caption, hashtags.`;

  try {
    // Try the primary model first, then fall back to the lighter model if Gemini is overloaded.
    let response;
    try {
      response = await ai.models.generateContent({
        model: "gemini-3.8-flash",
        contents: prompt,
        config: { temperature: 0.9, responseMimeType: "application/json" }
      });
    } catch (primaryError) {
      const status = primaryError?.status || primaryError?.code || primaryError?.error?.code;
      const message = String(primaryError?.message || "");
      const isTemporary = Number(status) === 503 || Number(status) === 429 || /high demand|unavailable|overloaded|resource_exhausted/i.test(message);
      if (!isTemporary) throw primaryError;
      console.warn("Primary Gemini model is busy; trying Gemini 3.5 Flash-Lite.");
      response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: prompt,
        config: { temperature: 0.9, responseMimeType: "application/json" }
      });
    }
    const parsed = JSON.parse(response.text || "{}");
    for (const key of ["hook", "body", "cta", "caption", "hashtags"]) {
      if (typeof parsed[key] !== "string" || !parsed[key].trim()) throw new Error("Gemini returned an incomplete script. Please try again.");
    }
    res.json({
      topic: topic.trim(), hook: parsed.hook.trim(), body: parsed.body.trim(), cta: parsed.cta.trim(),
      caption: parsed.caption.trim(), hashtags: parsed.hashtags.trim(), duration: seconds,
      bodyTiming: `3–${Math.max(8, seconds - 5)} SEC`, tone: safeTone, language: safeLanguage, platform: safePlatform
    });
  } catch (error) {
    console.error("Gemini generation error:", error);
    const status = error?.status || error?.code || error?.error?.code;
    const message = String(error?.message || "");
    const isBusy = Number(status) === 503 || /high demand|unavailable|overloaded/i.test(message);
    res.status(502).json({ error: isBusy
      ? "Gemini is busy right now. Both available models are temporarily unavailable. Please wait a little and try again."
      : "Gemini could not generate the script. Check the server error in PowerShell and try again." });
  }
});

app.listen(PORT, () => console.log(`ReelScript AI is running at http://localhost:${PORT}`));
