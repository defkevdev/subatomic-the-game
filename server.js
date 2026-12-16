// server.ts
import express from "express";
import dotenv from "dotenv";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
dotenv.config();
var __filename = fileURLToPath(import.meta.url);
var __dirname = path.dirname(__filename);
var app = express();
var port = Number(process.env.PORT) || 3e3;
app.use(express.json({ limit: "2mb" }));
var apiKey = process.env.GEMINI_API_KEY || "";
var ai = apiKey ? new GoogleGenAI({
  apiKey,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build"
    }
  }
}) : null;
var VALID_EH_CATEGORIES = /* @__PURE__ */ new Set([
  "geography",
  "nature",
  "science",
  "food",
  "movies",
  "music",
  "games",
  "history",
  "anime",
  "art",
  "creators",
  "psychology",
  "china",
  "thailand",
  "tech",
  "fashion",
  "everyday_objects",
  "poker",
  "gambling"
]);
var VALID_EH_SCALES = /* @__PURE__ */ new Set([
  "km",
  "m",
  "cm",
  "mm",
  "\xB5m",
  "nm",
  "subatomic"
]);
var VALID_EH_TIERS = /* @__PURE__ */ new Set([
  "plankton",
  "too_clever",
  "schooler",
  "rare",
  "deep_cut",
  "krillion"
]);
function normalizeTopicKey(text) {
  return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}
function stripParentheticalExamples(text) {
  return text.replace(/\s*[\(（]\s*(?:e\.?\s*g\.?|for example|such as|like\b|including\b|เช่น|อาทิ|ตัวอย่าง(?:เช่น)?|例如|比如|譬如|如(?!果|非|何|今|若))[^\)）]*[\)）]/gi, "").replace(/\s{2,}/g, " ").trim();
}
function pickRandomItems(items, count) {
  if (count <= 0 || items.length === 0) return [];
  const copy = [...items];
  const limit = Math.min(count, copy.length);
  for (let i = 0; i < limit; i++) {
    const j = i + Math.floor(Math.random() * (copy.length - i));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, limit);
}
function parseJsonArraySafely(rawText) {
  const trimmed = rawText.trim();
  try {
    const direct = JSON.parse(trimmed);
    return Array.isArray(direct) ? direct : [];
  } catch {
    const startIdx = trimmed.indexOf("[");
    if (startIdx === -1) throw new Error("Invalid JSON array from AI");
    let inString = false;
    let escaped = false;
    let depth = 0;
    let lastCompleteObjEnd = -1;
    for (let i = startIdx + 1; i < trimmed.length; i++) {
      const ch = trimmed[i];
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\" && inString) {
        escaped = true;
        continue;
      }
      if (ch === '"') {
        inString = !inString;
        continue;
      }
      if (inString) continue;
      if (ch === "{") {
        depth++;
      } else if (ch === "}") {
        depth--;
        if (depth === 0) {
          lastCompleteObjEnd = i;
        }
      }
    }
    if (lastCompleteObjEnd === -1) {
      throw new Error("Truncated AI response before any complete question object");
    }
    const repaired = `${trimmed.slice(startIdx, lastCompleteObjEnd + 1)}]`;
    const parsed = JSON.parse(repaired);
    return Array.isArray(parsed) ? parsed : [];
  }
}
var GEMINI_MODEL = "gemini-3.1-flash-lite";
var promptZhTranslationCache = /* @__PURE__ */ new Map();
var EMOJI_STRIP_REGEX = /[\p{Extended_Pictographic}\uFE0F\u200D]/gu;
function stripServerEmojis(text) {
  return text.replace(EMOJI_STRIP_REGEX, "").replace(/\s{2,}/g, " ").trim();
}
function parseVerifyJsonSafely(rawText) {
  const trimmed = rawText.trim();
  try {
    const parsed = JSON.parse(trimmed);
    return {
      ok: Boolean(parsed.ok ?? parsed.isCorrect),
      e: typeof (parsed.e ?? parsed.matchedEntity) === "string" ? String(parsed.e ?? parsed.matchedEntity) : "",
      t: typeof (parsed.t ?? parsed.tier) === "string" ? String(parsed.t ?? parsed.tier) : void 0,
      n: typeof (parsed.n ?? parsed.note) === "string" ? String(parsed.n ?? parsed.note) : ""
    };
  } catch {
    const okMatch = trimmed.match(/"(?:ok|isCorrect)"\s*:\s*(true|false)/i);
    const entityMatch = trimmed.match(/"(?:e|matchedEntity)"\s*:\s*"([^"]*)"/);
    const tierMatch = trimmed.match(/"(?:t|tier)"\s*:\s*"([^"]*)"/);
    const noteMatch = trimmed.match(/"(?:n|note)"\s*:\s*"([^"]*)/);
    if (!okMatch) {
      throw new Error("Malformed JSON from AI verify-answer");
    }
    let recoveredNote = noteMatch ? noteMatch[1].replace(/\\"/g, '"').trim() : "";
    if (recoveredNote && !/[.!?。]$/.test(recoveredNote)) {
      const lastSpace = recoveredNote.lastIndexOf(" ");
      if (lastSpace > 20) {
        recoveredNote = `${recoveredNote.slice(0, lastSpace).trim()}.`;
      }
    }
    return {
      ok: okMatch[1].toLowerCase() === "true",
      e: entityMatch ? entityMatch[1] : "",
      t: tierMatch ? tierMatch[1] : void 0,
      n: recoveredNote
    };
  }
}
app.post("/api/event-horizon/generate", async (req, res) => {
  const { existingTopics = [], playerHistory = [], language = "th" } = req.body ?? {};
  const isZh = language === "zh";
  if (!ai || !apiKey) {
    res.status(503).json({
      error: "Live AI Generator unavailable (GEMINI_API_KEY missing)",
      prompts: []
    });
    return;
  }
  const safeExisting = Array.isArray(existingTopics) ? existingTopics.map((s) => String(s).trim()).filter(Boolean).slice(0, 600) : [];
  const safeHistory = Array.isArray(playerHistory) ? playerHistory.map((s) => String(s).trim()).filter(Boolean).slice(-100) : [];
  const exclusionSet = new Set(
    [...safeExisting, ...safeHistory].map((t) => normalizeTopicKey(t))
  );
  const recentHistory = safeHistory.slice(-20);
  const sampledExisting = pickRandomItems(safeExisting, Math.max(0, 30 - recentHistory.length));
  const compactExclusionList = [...recentHistory, ...sampledExisting].slice(0, 30).map((item) => item.replace(/[\r\n,]+/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean).join(", ");
  const locLang = isZh ? "Simplified Chinese (<=14 chars)" : "Thai (<=12 words)";
  const systemInstruction = `Generate 20 fun everyday General Knowledge trivia prompts for SUBATOMIC Event Horizon as a compact JSON array.
Rules:
- Everyday common knowledge an average person recalls in 5-10s; answers must be short, common nouns easy to type within 15s.
- Mix fun familiar categories evenly: geography (countries,landmarks,capitals), food (dishes,fruits,drinks), nature (common animals), movies/music/games (pop culture), science (basic science,space), history (basic well-known history), everyday_objects (daily items).
- STRICTLY FORBID: technical jargon, lab equipment, rare grains/botany, microchip/silicon parts, or obscure sizes/measurements (never burette, sorghum, microgroove, silicon wafer patterns, or niche specs).
- Use natural scales s from (km,m,cm,mm) matching the topic; never repeat Skip items.
- No fame/size words (famous,major,important,popular,large,\u0E0A\u0E37\u0E48\u0E2D\u0E14\u0E31\u0E07,\u0E2A\u0E33\u0E04\u0E31\u0E0D,\u0E22\u0E2D\u0E14\u0E19\u0E34\u0E22\u0E21,\u8457\u540D,\u91CD\u8981,\u4E3B\u8981).
- No examples or parenthetical hints like (e.g. ...), (\u0E40\u0E0A\u0E48\u0E19 ...), (\u4F8B\u5982...).
- Keys: c(category), s(scale), p(EN <=10 words), l(${locLang}), a(2 short common-noun sample answers: 1 common, 1 rare with l=label${isZh ? " in ZH" : ""}, t=tier, p=sharePct 1-70).`;
  const userContent = `Batch:20|Lang:${isZh ? "zh" : "th"}|Skip:${compactExclusionList || "none"}`;
  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: userContent,
      config: {
        systemInstruction,
        maxOutputTokens: 1500,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              c: { type: Type.STRING },
              s: { type: Type.STRING },
              p: { type: Type.STRING },
              l: { type: Type.STRING },
              a: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    l: { type: Type.STRING },
                    t: { type: Type.STRING },
                    p: { type: Type.INTEGER }
                  },
                  required: ["l", "t", "p"]
                }
              }
            },
            required: ["c", "s", "p", "l", "a"]
          }
        }
      }
    });
    const rawText = (response.text ?? "[]").trim();
    const parsed = parseJsonArraySafely(rawText);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      throw new Error("AI returned empty question list");
    }
    const nowStamp = Date.now();
    const sanitized = [];
    const localSeen = /* @__PURE__ */ new Set();
    for (let i = 0; i < parsed.length; i++) {
      const rawItem = parsed[i];
      if (!rawItem || typeof rawItem !== "object") continue;
      const item = rawItem;
      const promptEn = stripParentheticalExamples(String(item.p ?? item.prompt ?? ""));
      const localized = stripParentheticalExamples(
        String(item.l ?? (isZh ? item.promptZh : item.promptTh) ?? "")
      );
      const promptZh = isZh ? localized : "";
      const promptTh = isZh ? localized || promptEn : localized || promptEn;
      if (!promptEn || promptEn.length < 6) continue;
      if (/\b(?:burette|sorghum|microgroove|silicon\s+wafer|photolithography|pipette|spectrometer)\b/i.test(`${promptEn} ${localized}`)) {
        continue;
      }
      const normKey = normalizeTopicKey(promptEn);
      if (exclusionSet.has(normKey) || localSeen.has(normKey)) {
        continue;
      }
      localSeen.add(normKey);
      const rawCat = String(item.c ?? item.category ?? "science").toLowerCase().trim();
      const category = VALID_EH_CATEGORIES.has(rawCat) ? rawCat : "science";
      const rawScale = String(item.s ?? item.scaleTag ?? "m").trim();
      const scaleTag = VALID_EH_SCALES.has(rawScale) ? rawScale : "m";
      const rawAnswers = Array.isArray(item.a ?? item.answers) ? item.a ?? item.answers : [];
      const cleanAnswers = rawAnswers.filter((a) => a && typeof a === "object").map((a) => {
        const ansObj = a;
        const label = String(ansObj.l ?? ansObj.label ?? "").trim();
        const rawTier = String(ansObj.t ?? ansObj.tier ?? "schooler").trim();
        const tier = VALID_EH_TIERS.has(rawTier) ? rawTier : "schooler";
        const sharePct = Math.max(
          1,
          Math.min(85, Math.round(Number(ansObj.p ?? ansObj.sharePct ?? 20)) || 20)
        );
        return { label, tier, sharePct, aliases: [] };
      }).filter((a) => a.label.length > 0).slice(0, 6);
      if (cleanAnswers.length === 0) continue;
      sanitized.push({
        id: `eh_${nowStamp}_${sanitized.length}`,
        category,
        scaleTag,
        prompt: promptEn,
        promptTh,
        ...promptZh ? { promptZh } : {},
        answers: cleanAnswers
      });
    }
    if (sanitized.length === 0) {
      throw new Error("No valid non-overlapping questions generated");
    }
    const scaleOrder = {
      km: 0,
      m: 1,
      cm: 2,
      mm: 3,
      "\xB5m": 4,
      nm: 5,
      subatomic: 6
    };
    const sorted = sanitized.slice(0, 20).sort((a, b) => {
      return (scaleOrder[a.scaleTag] ?? 1) - (scaleOrder[b.scaleTag] ?? 1);
    });
    res.status(200).json({
      prompts: sorted,
      modelUsed: GEMINI_MODEL
    });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.warn(`[Event Horizon AI Generator] ${GEMINI_MODEL} failed:`, errorMsg);
    res.status(502).json({
      error: errorMsg || "Failed to synthesize Event Horizon questions",
      prompts: []
    });
  }
});
app.post("/api/translate-prompt", async (req, res) => {
  const { promptId, prompt } = req.body ?? {};
  const cleanId = typeof promptId === "string" ? promptId.trim() : "";
  const cleanPrompt = typeof prompt === "string" ? prompt.trim() : "";
  if (!cleanPrompt) {
    res.status(400).json({ error: "Missing prompt text", promptZh: "" });
    return;
  }
  const cacheKey = cleanId || cleanPrompt;
  const cached = promptZhTranslationCache.get(cacheKey);
  if (cached) {
    res.status(200).json({ promptZh: cached, cached: true });
    return;
  }
  if (!ai || !apiKey) {
    res.status(200).json({ promptZh: "", unavailable: true });
    return;
  }
  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents: cleanPrompt,
      config: {
        systemInstruction: 'Translate trivia prompt to crisp Simplified Chinese. No examples or parenthetical hints, no fame/size bias words. JSON: {"promptZh":""}.',
        maxOutputTokens: 90,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            promptZh: { type: Type.STRING }
          },
          required: ["promptZh"]
        }
      }
    });
    const parsed = JSON.parse((response.text ?? "{}").trim());
    const promptZh = typeof parsed.promptZh === "string" ? stripParentheticalExamples(parsed.promptZh) : "";
    if (promptZh) {
      promptZhTranslationCache.set(cacheKey, promptZh);
      res.status(200).json({ promptZh });
      return;
    }
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.warn(`[Prompt ZH Translator] ${GEMINI_MODEL} failed:`, errorMsg);
  }
  res.status(200).json({ promptZh: "" });
});
app.post("/api/verify-answer", async (req, res) => {
  const {
    prompt,
    promptTh,
    promptZh,
    scaleUnit,
    scaleRange,
    playerAnswer,
    language = "th"
  } = req.body ?? {};
  if (!playerAnswer || typeof playerAnswer !== "string" || !playerAnswer.trim()) {
    res.status(400).json({
      isCorrect: false,
      matchedEntity: "",
      tier: "miss",
      note: "",
      reasonEn: "Empty answer submitted.",
      reasonTh: "\u0E44\u0E21\u0E48\u0E44\u0E14\u0E49\u0E1E\u0E34\u0E21\u0E1E\u0E4C\u0E04\u0E33\u0E15\u0E2D\u0E1A",
      reasonZh: "\u672A\u8F93\u5165\u4EFB\u4F55\u7B54\u6848",
      error: "Missing player answer"
    });
    return;
  }
  if (!ai || !apiKey) {
    console.warn("[AI Semantic Judge] GEMINI_API_KEY is not configured on server.");
    res.status(200).json({
      isCorrect: false,
      matchedEntity: "",
      tier: "miss",
      note: "",
      reasonEn: "AI Semantic Judge unavailable (GEMINI_API_KEY missing).",
      reasonTh: "\u0E23\u0E30\u0E1A\u0E1A AI \u0E15\u0E23\u0E27\u0E08\u0E04\u0E33\u0E15\u0E2D\u0E1A\u0E44\u0E21\u0E48\u0E1E\u0E23\u0E49\u0E2D\u0E21\u0E43\u0E0A\u0E49\u0E07\u0E32\u0E19\u0E0A\u0E31\u0E48\u0E27\u0E04\u0E23\u0E32\u0E27",
      reasonZh: "AI \u8BED\u4E49\u5224\u5B9A\u7CFB\u7EDF\u6682\u4E0D\u53EF\u7528",
      error: "AI Semantic Judge unavailable (GEMINI_API_KEY missing)"
    });
    return;
  }
  const activeLang = language === "zh" ? "zh" : language === "en" ? "en" : "th";
  const langCode = activeLang === "th" ? "TH" : activeLang === "zh" ? "ZH" : "EN";
  const activePrompt = (typeof prompt === "string" && prompt.trim() || (activeLang === "th" && typeof promptTh === "string" ? promptTh.trim() : "") || (activeLang === "zh" && typeof promptZh === "string" ? promptZh.trim() : "")).slice(0, 180);
  const unitText = (typeof scaleUnit === "string" && scaleUnit.trim() || typeof scaleRange === "string" && scaleRange.trim().slice(0, 24) || "m").slice(0, 24);
  const answerText = playerAnswer.trim().slice(0, 120);
  const systemInstruction = `Judge SUBATOMIC trivia. Accept EN/TH/ZH, aliases, typos, commonsense real or media fits; reject only unrelated/nonsense.
Tiers: plankton|too_clever|schooler|rare|deep_cut|krillion|miss.
JSON only: ok(bool), e(entity name or ""), t(tier), n(<=90 char ${langCode} fact/reason, no emojis, no status filler).`;
  const contents = `Q:${activePrompt}
U:${unitText}
A:${answerText}`;
  try {
    const response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config: {
        systemInstruction,
        maxOutputTokens: 150,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            ok: { type: Type.BOOLEAN },
            e: { type: Type.STRING },
            t: { type: Type.STRING },
            n: { type: Type.STRING }
          },
          required: ["ok", "e", "t", "n"]
        }
      }
    });
    const responseText = response.text?.trim() || "{}";
    const parsed = parseVerifyJsonSafely(responseText);
    const isCorrect = Boolean(parsed.ok);
    const rawTier = String(parsed.t ?? (isCorrect ? "deep_cut" : "miss")).trim();
    const tier = isCorrect ? VALID_EH_TIERS.has(rawTier) ? rawTier : "deep_cut" : "miss";
    const cleanNote = typeof parsed.n === "string" ? stripServerEmojis(parsed.n).slice(0, 240) : "";
    res.status(200).json({
      isCorrect,
      matchedEntity: typeof parsed.e === "string" ? parsed.e.trim() : "",
      tier,
      note: cleanNote,
      scaleUnit: unitText,
      reasonEn: activeLang === "en" ? cleanNote : "",
      reasonTh: activeLang === "th" ? cleanNote : "",
      reasonZh: activeLang === "zh" ? cleanNote : ""
    });
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    console.warn(`[AI Semantic Judge] ${GEMINI_MODEL} failed:`, errorMsg);
    res.status(200).json({
      isCorrect: false,
      matchedEntity: "",
      tier: "miss",
      note: "",
      reasonEn: "Verification timed out or failed.",
      reasonTh: "\u0E44\u0E21\u0E48\u0E2A\u0E32\u0E21\u0E32\u0E23\u0E16\u0E40\u0E0A\u0E37\u0E48\u0E2D\u0E21\u0E15\u0E48\u0E2D\u0E23\u0E30\u0E1A\u0E1A\u0E15\u0E23\u0E27\u0E08\u0E04\u0E33\u0E15\u0E2D\u0E1A AI \u0E44\u0E14\u0E49",
      reasonZh: "\u65E0\u6CD5\u8FDE\u63A5 AI \u8BED\u4E49\u5224\u5B9A\u7CFB\u7EDF",
      error: errorMsg
    });
  }
});
var isProduction = process.env.NODE_ENV === "production";
if (isProduction) {
  app.use(express.static(path.resolve(__dirname, "dist")));
  app.get("*", (_req, res) => {
    res.sendFile(path.resolve(__dirname, "dist", "index.html"));
  });
} else {
  const { createServer: createViteServer } = await import("vite");
  const vite = await createViteServer({
    server: {
      middlewareMode: true,
      hmr: process.env.DISABLE_HMR !== "true"
    },
    appType: "spa"
  });
  app.use(vite.middlewares);
}
app.listen(port, "0.0.0.0", () => {
  console.log(`[SUBATOMIC] Full-stack dev server running on http://0.0.0.0:${port}`);
});
