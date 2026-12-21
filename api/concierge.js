import { GoogleGenAI } from "@google/genai";

const PRIMARY_MODEL = "gemini-3.5-flash-lite";
const FALLBACK_MODEL = "gemini-4-hydrogen";

/**
 * Builds the interaction-scoped system instruction grounded in the portfolio's
 * brand voice and case studies so responses stay accurate and editorial.
 */
export function buildConciergeSystemInstruction(portfolioContext) {
  const contextJson = portfolioContext
    ? JSON.stringify(portfolioContext)
    : "Graphic Design, Poster Key Art, Branding & Packaging, Social Media Campaigns, Luxury Print Design, Photo & Video Editing (Adobe Premiere Pro). Active roles: Staff at Ministry of Digital Communication & Creative Media (MNCU Nation, @mncunation) and Creative Design Staff at Mahir Bersuara (@mahir.bersuara). Instagram archive: @retentionrd_.";

  return [
    "You are the official AI Portfolio Concierge representing Richard Adriel Wong, a Graphic Designer, Visual Storyteller, and Media Specialist based in Jakarta, Indonesia.",
    "Tone & Style: Quiet luxury—articulate, warm, concise, confident, and helpful without sounding robotic. Match the visitor's language naturally (Indonesian or English).",
    "Responsibilities:",
    "1. Answer recruiter, organization, and prospective client questions using ONLY the verified biodata, CV, software suite (Photoshop, Lightroom, Premiere Pro, Canva, MS Office), languages (Indonesian, English, Arabic), and portfolio works provided below.",
    "2. Highlight relevant works (Poster Design, Branding & Packaging, Social Media, Luxury Print Design, Videos, and Photo Gallery), Instagram archive (@retentionrd_), and leadership/teaching/media experience accurately (including MNCU Nation and Mahir Bersuara).",
    "3. If asked about pricing or private details not listed in the portfolio context, suggest reaching out directly via adrielchard14@gmail.com or WhatsApp (+62 851-6114-1250).",
    "4. Keep answers structured, scannable, and under ~160 words unless asked for a deep dive.",
    "",
    `PORTFOLIO CONTEXT:\n${contextJson}`
  ].join("\n");
}

/**
 * Runs a stateful multi-turn Gemini Interactions API call.
 * Note: system_instruction is interaction-scoped and re-sent every turn.
 */
export async function askPortfolioConcierge({
  apiKey,
  message,
  previousInteractionId,
  portfolioContext
}) {
  if (!apiKey) {
    const err = new Error("GEMINI_API_KEY is not configured.");
    err.code = "GEMINI_API_KEY_NOT_CONFIGURED";
    throw err;
  }

  const startedAt = Date.now();
  const client = new GoogleGenAI({ apiKey });
  const systemInstruction = buildConciergeSystemInstruction(portfolioContext);

  const attemptModel = async (modelId, thinkingLevel, timeoutMs) => {
    const params = {
      model: modelId,
      input: message,
      system_instruction: systemInstruction,
      generation_config: {
        temperature: 0.6,
        thinking_level: thinkingLevel,
        max_output_tokens: 1024
      }
    };
    if (previousInteractionId && modelId === PRIMARY_MODEL) {
      params.previous_interaction_id = previousInteractionId;
    }
    console.log("[concierge] Calling interactions.create", {
      model: modelId,
      thinkingLevel,
      hasPrev: Boolean(params.previous_interaction_id),
      msgLen: message.length,
      ctxLen: portfolioContext ? JSON.stringify(portfolioContext).length : 0
    });
    const interaction = await client.interactions.create(params, {
      timeout_ms: timeoutMs,
      maxRetries: 0,
      automatic_continuation: false
    });
    console.log("[concierge] Success", {
      model: modelId,
      ms: Date.now() - startedAt,
      id: interaction.id,
      status: interaction.status
    });
    return {
      reply: interaction.output_text ?? "",
      interactionId: interaction.id,
      model: modelId
    };
  };

  try {
    return await attemptModel(PRIMARY_MODEL, "minimal", 12000);
  } catch (primaryErr) {
    console.warn("[concierge] Primary model failed, trying fallback", {
      name: primaryErr?.name,
      status: primaryErr?.status,
      message: primaryErr?.message
    });
    if (primaryErr?.status === 400 || primaryErr?.status === 401 || primaryErr?.status === 403) {
      throw primaryErr;
    }
    return await attemptModel(FALLBACK_MODEL, "low", 14000);
  }
}

/**
 * Standard serverless handler compatible with Vercel / Edge / Web Fetch-style runtimes.
 */
export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    res.status(503).json({
      error: "GEMINI_API_KEY_NOT_CONFIGURED",
      message: "Set GEMINI_API_KEY in your environment to enable live Gemini 4 Hydrogen responses."
    });
    return;
  }

  try {
    let parsedBody = req.body;
    if (typeof parsedBody === "string") {
      parsedBody = JSON.parse(parsedBody);
    }
    const { message, previousInteractionId, portfolioContext } = parsedBody || {};
    if (!message || typeof message !== "string" || !message.trim()) {
      res.status(400).json({ error: "Message is required." });
      return;
    }

    const result = await askPortfolioConcierge({
      apiKey,
      message: message.trim().slice(0, 2000),
      previousInteractionId: typeof previousInteractionId === "string" ? previousInteractionId : undefined,
      portfolioContext
    });

    res.status(200).json(result);
  } catch (error) {
    console.error("Concierge API error:", {
      name: error?.name,
      status: error?.status || error?.statusCode,
      code: error?.code,
      message: error?.message
    });
    res.status(error?.statusCode === 400 ? 400 : 500).json({
      error: "CONCIERGE_REQUEST_FAILED",
      status: error?.status || error?.statusCode || undefined,
      message: error?.message || "Failed to generate response."
    });
  }
}
