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
  "thailand"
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
var FLASH_LITE_MODELS = ["gemini-flash-lite-latest", "gemini-3.1-flash-lite"];
var VERIFY_ANSWER_MODELS = ["gemini-3.1-flash-lite", "gemini-flash-lite-latest"];
var promptZhTranslationCache = /* @__PURE__ */ new Map();
var EMOJI_STRIP_REGEX = /[\p{Extended_Pictographic}\uFE0F\u200D]/gu;
function stripServerEmojis(text) {
  return text.replace(EMOJI_STRIP_REGEX, "").replace(/\s{2,}/g, " ").trim();
}
function parseVerifyJsonSafely(rawText) {
  const trimmed = rawText.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const isCorrectMatch = trimmed.match(/"isCorrect"\s*:\s*(true|false)/i);
    const entityMatch = trimmed.match(/"matchedEntity"\s*:\s*"([^"]*)"/);
    const tierMatch = trimmed.match(/"tier"\s*:\s*"([^"]*)"/);
    const noteMatch = trimmed.match(/"note"\s*:\s*"([^"]*)/);
    if (!isCorrectMatch) {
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
      isCorrect: isCorrectMatch[1].toLowerCase() === "true",
      matchedEntity: entityMatch ? entityMatch[1] : "",
      tier: tierMatch ? tierMatch[1] : void 0,
      note: recoveredNote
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
  const safeHistory = Array.isArray(playerHistory) ? playerHistory.map((s) => String(s).trim()).filter(Boolean).slice(-200) : [];
  const exclusionSet = new Set(
    [...safeExisting, ...safeHistory].map((t) => normalizeTopicKey(t))
  );
  const recentHistory = safeHistory.slice(-40);
  const remainingSlots = Math.max(0, 40 - recentHistory.length);
  const sampledExisting = pickRandomItems(safeExisting, remainingSlots);
  const compactExclusionList = [...recentHistory, ...sampledExisting].slice(0, 40).map((item) => item.replace(/[\r\n,]+/g, " ").replace(/\s+/g, " ").trim()).filter(Boolean).join(", ");
  const systemInstruction = isZh ? `You generate 20 fresh, non-overlapping trivia questions for SUBATOMIC "EVENT HORIZON" mode in Simplified Chinese (\u7B80\u4F53\u4E2D\u6587) as a JSON array.
Rules:
- Never duplicate or paraphrase anything in the Exclusion List.
- Cover all 7 physical scales (~2-3 each): "km" (1km+ cosmic/geographical), "m" (1-100m structures/vehicles/life), "cm" (1-99cm objects/organs/dishes), "mm" (1-9mm insects/seeds/micro-parts), "\xB5m" (1-999\xB5m cells/microbes/fibers), "nm" (0.1-999nm molecules/viruses/proteins), "subatomic" (<0.1nm particles/forces/constants).
- Categories: geography, nature, science, food, movies, music, games, history, anime, art, creators, psychology, china, thailand (include 1-2 china questions and 1-2 thailand questions covering geography, landmarks, history, culture, cuisine, herbs, or science matching the target scale).
- Keep prompts concise: prompt (English <= 12 words for deduplication) and promptZh (natural, crisp Simplified Chinese <= 18 chars).
- STRICT NEGATIVE CONSTRAINT (NO FAME/SIZE/IMPORTANCE BIAS): NEVER use adjectives restricting answers to famous, important, popular, or large things (STRICT BAN on: "major", "important", "famous", "popular", "well-known", "key", "main", "prominent", "notable", "iconic", "large", "legendary", "\u91CD\u8981", "\u8457\u540D", "\u77E5\u540D", "\u4E3B\u8981", "\u5927\u578B", "\u7ECF\u5178", "\u4EE3\u8868\u6027", "\u6807\u5FD7\u6027"). Every question MUST be an open-ended neutral category or component prompt allowing both common macro answers and obscure rare answers for scale multipliers.
- STRICT NEGATIVE CONSTRAINT (NO EXAMPLES): NEVER include examples, hints, or parenthetical examples/clarifications in prompt or promptZh (NO "(e.g. ...)", "(eg. ...)", "(for example ...)", "(such as ...)", "(like ...)", "(\u4F8B\u5982...)", "(\u5982...)", "(\u6BD4\u5982...)", "\uFF08\u4F8B\u5982...\uFF09", "\uFF08\u5982...\uFF09", "\uFF08\u6BD4\u5982...\uFF09"). Every question must stand alone with zero hints or sample answers.
- Provide 2 sample answers per question (1 common, 1 rare) with label in Simplified Chinese, optional aliases array with English/common synonym, tier ("plankton"|"too_clever"|"schooler"|"rare"|"deep_cut"|"krillion"), and sharePct (1-70).` : `You generate 20 fresh, non-overlapping trivia questions for SUBATOMIC "EVENT HORIZON" mode as a JSON array.
Rules:
- Never duplicate or paraphrase anything in the Exclusion List.
- Cover all 7 physical scales (~2-3 each): "km" (1km+ cosmic/geographical), "m" (1-100m structures/vehicles/life), "cm" (1-99cm objects/organs/dishes), "mm" (1-9mm insects/seeds/micro-parts), "\xB5m" (1-999\xB5m cells/microbes/fibers), "nm" (0.1-999nm molecules/viruses/proteins), "subatomic" (<0.1nm particles/forces/constants).
- Categories: geography, nature, science, food, movies, music, games, history, anime, art, creators, psychology, china, thailand (include 1-2 china questions and 1-2 thailand questions covering geography, landmarks, history, culture, cuisine, herbs, or science matching the target scale).
- Keep prompts concise (English <= 12 words, natural Thai promptTh <= 15 words) to fit token limits.
- STRICT NEGATIVE CONSTRAINT (NO FAME/SIZE/IMPORTANCE BIAS): NEVER use adjectives restricting answers to famous, important, popular, or large things (STRICT BAN on: "major", "important", "famous", "popular", "well-known", "key", "main", "prominent", "notable", "iconic", "large", "legendary", "\u0E2A\u0E33\u0E04\u0E31\u0E0D", "\u0E2A\u0E32\u0E22\u0E2A\u0E33\u0E04\u0E31\u0E0D", "\u0E02\u0E19\u0E32\u0E14\u0E43\u0E2B\u0E0D\u0E48", "\u0E0A\u0E37\u0E48\u0E2D\u0E14\u0E31\u0E07", "\u0E22\u0E2D\u0E14\u0E19\u0E34\u0E22\u0E21", "\u0E2B\u0E25\u0E31\u0E01", "\u0E17\u0E35\u0E48\u0E23\u0E39\u0E49\u0E08\u0E31\u0E01\u0E01\u0E31\u0E19\u0E14\u0E35", "\u0E42\u0E14\u0E14\u0E40\u0E14\u0E48\u0E19", "\u0E22\u0E34\u0E48\u0E07\u0E43\u0E2B\u0E0D\u0E48", "\u91CD\u8981", "\u8457\u540D", "\u77E5\u540D", "\u4E3B\u8981", "\u5927\u578B"). Every question MUST be an open-ended neutral category or component prompt allowing both common macro answers and obscure rare answers for scale multipliers.
- STRICT NEGATIVE CONSTRAINT (NO EXAMPLES): NEVER include examples, hints, or parenthetical examples/clarifications in prompt or promptTh (NO "(e.g. ...)", "(eg. ...)", "(for example ...)", "(such as ...)", "(like ...)", "(\u0E40\u0E0A\u0E48\u0E19 ...)", "(\u0E2D\u0E32\u0E17\u0E34 ...)", "(\u0E15\u0E31\u0E27\u0E2D\u0E22\u0E48\u0E32\u0E07\u0E40\u0E0A\u0E48\u0E19 ...)", "(\u4F8B\u5982...)", "(\u5982...)"). Every question must stand alone with zero hints or sample answers.
- Provide 2 sample answers per question (1 common, 1 rare) with label, tier ("plankton"|"too_clever"|"schooler"|"rare"|"deep_cut"|"krillion"), and sharePct (1-70).`;
  const userContent = `Generate 20 fresh Event Horizon questions${isZh ? " (Simplified Chinese mode)" : ""}.
Exclude: ${compactExclusionList || "None"}`;
  const modelsToTry = [...FLASH_LITE_MODELS];
  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: userContent,
        config: {
          systemInstruction,
          maxOutputTokens: isZh ? 1850 : 1500,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                category: {
                  type: Type.STRING,
                  description: "geography, nature, science, food, movies, music, games, history, anime, art, creators, psychology, china, or thailand"
                },
                scaleTag: {
                  type: Type.STRING,
                  description: "km, m, cm, mm, \xB5m, nm, or subatomic"
                },
                prompt: {
                  type: Type.STRING,
                  description: "Concise open-ended neutral English trivia prompt (<= 12 words). NO examples/hints, NO fame/size words (major/famous/important/large)."
                },
                ...isZh ? {
                  promptZh: {
                    type: Type.STRING,
                    description: "Natural, neutral Simplified Chinese prompt (<= 20 Chinese chars). NO examples/hints, NO fame/size words (\u91CD\u8981/\u8457\u540D/\u77E5\u540D/\u4E3B\u8981/\u5927\u578B)."
                  }
                } : {
                  promptTh: {
                    type: Type.STRING,
                    description: "Concise neutral Thai translation (<= 15 words). NO examples/hints, NO fame/size words (\u0E2A\u0E33\u0E04\u0E31\u0E0D/\u0E0A\u0E37\u0E48\u0E2D\u0E14\u0E31\u0E07/\u0E02\u0E19\u0E32\u0E14\u0E43\u0E2B\u0E0D\u0E48/\u0E22\u0E2D\u0E14\u0E19\u0E34\u0E22\u0E21)."
                  }
                },
                answers: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      label: { type: Type.STRING },
                      tier: {
                        type: Type.STRING,
                        description: "plankton, too_clever, schooler, rare, deep_cut, or krillion"
                      },
                      sharePct: { type: Type.INTEGER },
                      ...isZh ? {
                        aliases: {
                          type: Type.ARRAY,
                          items: { type: Type.STRING }
                        }
                      } : {}
                    },
                    required: ["label", "tier", "sharePct"]
                  }
                }
              },
              required: isZh ? ["category", "scaleTag", "prompt", "promptZh", "answers"] : ["category", "scaleTag", "prompt", "promptTh", "answers"]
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
        const promptEn = stripParentheticalExamples(String(item.prompt ?? ""));
        const promptZh = item.promptZh ? stripParentheticalExamples(String(item.promptZh)) : "";
        const promptTh = stripParentheticalExamples(String(item.promptTh ?? "")) || promptZh || promptEn;
        if (!promptEn || promptEn.length < 8) continue;
        const normKey = normalizeTopicKey(promptEn);
        if (exclusionSet.has(normKey) || localSeen.has(normKey)) {
          continue;
        }
        localSeen.add(normKey);
        const rawCat = String(item.category ?? "science").toLowerCase().trim();
        const category = VALID_EH_CATEGORIES.has(rawCat) ? rawCat : "science";
        const rawScale = String(item.scaleTag ?? "m").trim();
        const scaleTag = VALID_EH_SCALES.has(rawScale) ? rawScale : "m";
        const rawAnswers = Array.isArray(item.answers) ? item.answers : [];
        const cleanAnswers = rawAnswers.filter((a) => a && typeof a === "object").map((a) => {
          const label = String(a.label ?? "").trim();
          const rawTier = String(a.tier ?? "schooler").trim();
          const tier = VALID_EH_TIERS.has(rawTier) ? rawTier : "schooler";
          const sharePct = Math.max(1, Math.min(85, Math.round(Number(a.sharePct ?? 20)) || 20));
          const aliases = Array.isArray(a.aliases) ? a.aliases.map((al) => String(al).trim()).filter(Boolean).slice(0, 12) : [];
          return { label, tier, sharePct, aliases };
        }).filter((a) => a.label.length > 0).slice(0, 8);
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
        modelUsed: model
      });
      return;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.warn(`[Event Horizon AI Generator] Model ${model} failed:`, errorMsg);
      if (model === modelsToTry[modelsToTry.length - 1]) {
        res.status(502).json({
          error: errorMsg || "Failed to synthesize Event Horizon questions",
          prompts: []
        });
        return;
      }
    }
  }
});
app.post("/api/translate-prompt", async (req, res) => {
  const { promptId, prompt, category, scaleRange } = req.body ?? {};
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
  for (const model of FLASH_LITE_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: `Category: ${category || "general"}
Scale: ${scaleRange || "any"}
Prompt: ${cleanPrompt}`,
        config: {
          systemInstruction: "Translate this quantum trivia prompt into crisp, natural, neutral Simplified Chinese (\u7B80\u4F53\u4E2D\u6587) suitable for a Dark Sci-Fi trivia UI. Keep proper nouns recognizable and preserve any constraints (letter count, region). STRICT NEGATIVE CONSTRAINT: NEVER add or include examples, hints, or parenthetical examples such as (\u4F8B\u5982...), (\u6BD4\u5982...), (\u5982...), or (e.g. ...), and never insert fame/importance/size bias words like \u91CD\u8981, \u8457\u540D, \u77E5\u540D, \u4E3B\u8981, \u5927\u578B. Return JSON with promptZh only.",
          maxOutputTokens: 90,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              promptZh: {
                type: Type.STRING,
                description: "Natural Simplified Chinese translation of the prompt with no examples or hints."
              }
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
      console.warn(`[Prompt ZH Translator] Model ${model} failed:`, errorMsg);
    }
  }
  res.status(200).json({ promptZh: "" });
});
app.post("/api/verify-answer", async (req, res) => {
  const { prompt, promptTh, promptZh, scaleRange, playerAnswer, mode, language = "th" } = req.body ?? {};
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
  const promptText = (prompt || "").trim();
  const promptThaiText = (promptTh || "").trim();
  const promptZhText = (promptZh || "").trim();
  const scaleText = (scaleRange || "Unknown scale").trim();
  const answerText = playerAnswer.trim();
  const isEventHorizon = mode === "event_horizon";
  const activeLang = language === "zh" ? "zh" : language === "en" ? "en" : "th";
  const noteLangLabel = activeLang === "th" ? "Thai (\u0E20\u0E32\u0E29\u0E32\u0E44\u0E17\u0E22)" : activeLang === "zh" ? "Simplified Chinese (\u7B80\u4F53\u4E2D\u6587)" : "English";
  const systemInstruction = `Deep Semantic Judge for SUBATOMIC${isEventHorizon ? " (EVENT HORIZON)" : ""}.
Accept Thai, English, Simplified/Traditional Chinese, Latin/IUPAC, and valid synonyms.
Accept only if ALL 3 hold:
1. EXISTENCE: Real entity (unless prompt asks about fiction/media).
2. CONDITIONS: Satisfies all prompt rules.
3. SCALE: Matches target physical scale (unless abstract/conceptual).
Accept obscure scientific/cultural gems (rare/deep_cut/krillion). Reject wrong scale, wrong category, or gibberish.
Tiers: plankton (obvious), too_clever (common trap), schooler (general), rare (uncommon), deep_cut (obscure), krillion (ultra-rare), miss (wrong).
Output field "note" in ${noteLangLabel} (1-2 crisp, informative sentences, <= 140 chars for EN/TH or <= 60 chars for ZH):
- If isCorrect=true: Explain what matchedEntity is and share 1 concrete, interesting fact linking it to the prompt and scale. NEVER echo status phrases like "\u0E15\u0E23\u0E07\u0E15\u0E32\u0E21\u0E40\u0E07\u0E37\u0E48\u0E2D\u0E19\u0E44\u0E02", "\u0E1C\u0E48\u0E32\u0E19\u0E01\u0E32\u0E23\u0E15\u0E23\u0E27\u0E08\u0E2A\u0E2D\u0E1A", "correct", "verified", "matches criteria", "\u7B26\u5408\u6761\u4EF6".
- If isCorrect=false: Briefly state specifically why the answer misses the prompt condition or physical scale.
- STRICT: NO emojis anywhere.${activeLang === "zh" ? " Format matchedEntity naturally in Simplified Chinese." : ""}`;
  const contents = `Prompt: ${promptText}${promptThaiText ? ` | TH: ${promptThaiText}` : ""}${promptZhText ? ` | ZH: ${promptZhText}` : ""}
Scale: ${scaleText}
Answer: ${answerText}`;
  const modelsToTry = [...VERIFY_ANSWER_MODELS];
  for (const model of modelsToTry) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents,
        config: {
          systemInstruction,
          maxOutputTokens: 150,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isCorrect: {
                type: Type.BOOLEAN
              },
              matchedEntity: {
                type: Type.STRING,
                description: "Canonical entity name, or empty string if wrong."
              },
              tier: {
                type: Type.STRING,
                description: "plankton, too_clever, schooler, rare, deep_cut, krillion, or miss."
              },
              note: {
                type: Type.STRING,
                description: `Concise 1-2 sentence trivia/context note in ${noteLangLabel} with no emojis and no status repetition.`
              }
            },
            required: ["isCorrect", "matchedEntity", "tier", "note"]
          }
        }
      });
      const responseText = response.text?.trim() || "{}";
      const parsed = parseVerifyJsonSafely(responseText);
      const isCorrect = Boolean(parsed.isCorrect);
      const rawTier = String(parsed.tier ?? (isCorrect ? "deep_cut" : "miss")).trim();
      const tier = isCorrect ? VALID_EH_TIERS.has(rawTier) ? rawTier : "deep_cut" : "miss";
      const cleanNote = typeof parsed.note === "string" ? stripServerEmojis(parsed.note).slice(0, 240) : "";
      res.status(200).json({
        isCorrect,
        matchedEntity: typeof parsed.matchedEntity === "string" ? parsed.matchedEntity.trim() : "",
        tier,
        note: cleanNote,
        reasonEn: activeLang === "en" ? cleanNote : "",
        reasonTh: activeLang === "th" ? cleanNote : "",
        reasonZh: activeLang === "zh" ? cleanNote : ""
      });
      return;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : String(err);
      console.warn(`[AI Semantic Judge] Model ${model} evaluation attempt failed:`, errorMsg);
      if (model === modelsToTry[modelsToTry.length - 1]) {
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
        return;
      }
    }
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
