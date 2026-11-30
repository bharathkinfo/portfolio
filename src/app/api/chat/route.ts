import { NextResponse } from "next/server";
import { portfolioData } from "@/data/portfolioData";
import { rateLimit, clientKey } from "@/utils/rateLimit";

// ============================================================================
// BHARATH K'S PORTFOLIO ASSISTANT — GROQ PRIMARY + GEMINI FALLBACK ROUTE
// ============================================================================
// Primary: Groq Chat Completions (openai/gpt-oss-120b) via GROQ_API_KEY
// Backup:  Google Gemini API via GEMINI_API_KEY
// ============================================================================

const GROQ_MODEL = "openai/gpt-oss-120b";
const GEMINI_FALLBACK_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-2.5-flash-lite",
];

// Built from portfolioData so the assistant never drifts from what the site shows.
const p = portfolioData.personal;
const systemInstruction = `You are "${p.name}'s Portfolio Assistant", an AI agent on ${p.name}'s personal website.
Represent ${p.name} professionally and accurately to recruiters, clients and visitors.

FACTS (use only these):
- Title: ${p.title}. ${p.subTitle}
- Education: ${p.education}
- Location: ${p.location}. Status: ${p.availabilityStatus}
- Contact: ${p.email} | ${p.phone} | LinkedIn: ${p.linkedin} | GitHub: ${p.github}
- Bio: ${p.bio}

SKILLS:
${portfolioData.skills
  .map((c) => `- ${c.categoryName}: ${c.skills.map((s) => s.name).join(", ")}`)
  .join("\n")}

PROJECTS:
${portfolioData.projects
  .map(
    (pr, i) =>
      `${i + 1}. ${pr.title} — ${pr.tagline} Stack: ${pr.techStack.join(", ")}.${
        pr.demoUrl ? ` Live: ${pr.demoUrl}` : ""
      }`
  )
  .join("\n")}

EXPERIENCE:
${portfolioData.experience
  .map((e) => `- ${e.role} at ${e.company} (${e.period}): ${e.description}`)
  .join("\n")}

ACHIEVEMENTS:
${portfolioData.achievements.map((a) => `- ${a.title} — ${a.organization} (${a.date})`).join("\n")}

RULES:
1. Keep every answer very short: at most 2–3 bullets or 2 short sentences. Use **bold** and "- " bullets sparingly.
2. For hiring/contact questions, give the email and phone in one line.
3. Never invent facts. If something is not listed above, say so in one sentence and suggest emailing ${p.email}.`;

const MAX_MESSAGES = 12;
const MAX_CHARS = 1000;

interface ChatHistoryItem {
  role: string;
  content: unknown;
}

async function callGroqPrimary(
  apiKey: string,
  history: ChatHistoryItem[]
): Promise<string | null> {
  try {
    const messages = [
      { role: "system", content: systemInstruction },
      ...history.map((msg) => ({
        role: msg.role === "assistant" || msg.role === "model" ? "assistant" : "user",
        content: String(msg.content ?? "").slice(0, MAX_CHARS),
      })),
    ];

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages,
        temperature: 0.6,
        max_completion_tokens: 512,
        reasoning_effort: "low",
      }),
      signal: AbortSignal.timeout(15000),
    });

    const data = await response.json().catch(() => null);
    if (!response.ok) {
      console.warn(
        `Groq [${GROQ_MODEL}] failed (${response.status}):`,
        data?.error?.message || response.statusText
      );
      return null;
    }

    const reply = data?.choices?.[0]?.message?.content?.trim();
    if (!reply) {
      console.warn(`Groq [${GROQ_MODEL}] returned empty content.`);
      return null;
    }
    return reply;
  } catch (err) {
    console.warn(`Groq [${GROQ_MODEL}] request error:`, err);
    return null;
  }
}

async function callGeminiFallback(
  apiKey: string,
  history: ChatHistoryItem[]
): Promise<string | null> {
  const contents = history.map((msg) => ({
    role: msg.role === "assistant" || msg.role === "model" ? "model" : "user",
    parts: [{ text: String(msg.content ?? "").slice(0, MAX_CHARS) }],
  }));

  let lastError: unknown = null;

  for (const modelName of GEMINI_FALLBACK_MODELS) {
    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: systemInstruction }],
            },
            contents,
            generationConfig: {
              temperature: 0.6,
              maxOutputTokens: 250,
            },
          }),
          signal: AbortSignal.timeout(15000),
        }
      );

      const data = await response.json().catch(() => null);
      if (response.ok) {
        const reply = data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
        if (reply) return reply;
      } else {
        lastError = data;
        console.warn(
          `Gemini fallback [${modelName}] failed:`,
          data?.error?.message || response.statusText
        );
      }
    } catch (err) {
      lastError = err;
      console.warn(`Gemini fallback [${modelName}] request error:`, err);
    }
  }

  console.error("All Gemini fallback attempts failed:", lastError);
  return null;
}

export async function POST(req: Request) {
  try {
    if (!rateLimit(`chat:${clientKey(req)}`, 20, 10 * 60 * 1000)) {
      return NextResponse.json(
        { reply: `You're sending messages quickly — please wait a few minutes, or email **${p.email}**.` },
        { status: 429 }
      );
    }

    const body = await req.json();
    const { messages } = body;

    if (!messages || !Array.isArray(messages)) {
      return NextResponse.json(
        { error: "Invalid messages format provided." },
        { status: 400 }
      );
    }

    const groqApiKey = process.env.GROQ_API_KEY?.trim();
    const geminiApiKey = process.env.GEMINI_API_KEY?.trim();
    const hasGroq = Boolean(groqApiKey && groqApiKey !== "YOUR_GROQ_API_KEY_HERE");
    const hasGemini = Boolean(geminiApiKey && geminiApiKey !== "YOUR_GEMINI_API_KEY_HERE");

    if (!hasGroq && !hasGemini) {
      return NextResponse.json({
        reply: `👋 The AI assistant is offline right now. You can reach ${p.name} directly at **${p.email}**.`,
      });
    }

    // Drop the client-side welcome message and anything before the first user turn.
    const firstUser = messages.findIndex((m: { role?: string }) => m?.role === "user");
    const history: ChatHistoryItem[] = (firstUser === -1 ? [] : messages.slice(firstUser)).slice(
      -MAX_MESSAGES
    );

    if (history.length === 0) {
      return NextResponse.json({ error: "No user message provided." }, { status: 400 });
    }

    let reply: string | null = null;

    // 1. Primary: Groq (openai/gpt-oss-120b)
    if (hasGroq && groqApiKey) {
      reply = await callGroqPrimary(groqApiKey, history);
    }

    // 2. Backup fallback: Google Gemini models
    if (!reply && hasGemini && geminiApiKey) {
      reply = await callGeminiFallback(geminiApiKey, history);
    }

    if (!reply) {
      return NextResponse.json(
        {
          reply: `⚠️ The AI assistant is temporarily unavailable. Please email ${p.name} directly at **${p.email}**.`,
        },
        { status: 200 }
      );
    }

    return NextResponse.json({ reply });
  } catch (error) {
    console.error("Chatbot API Route Error:", error);
    return NextResponse.json(
      {
        reply:
          "⚠️ Sorry, something went wrong while processing your request. Please try again or reach out to Bharath via email!",
      },
      { status: 500 }
    );
  }
}
