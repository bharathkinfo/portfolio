import { NextResponse } from "next/server";
import { portfolioData } from "@/data/portfolioData";
import { rateLimit, clientKey } from "@/utils/rateLimit";

// ============================================================================
// BHARATH K'S PORTFOLIO ASSISTANT — GEMINI API BACKEND ROUTE
// ============================================================================
// 1. Get your API Key from Google AI Studio: https://aistudio.google.com/
// 2. Add it to your .env.local file in the root directory:
//    GEMINI_API_KEY=your_actual_api_key_here
// ============================================================================

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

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

    // Check if GEMINI_API_KEY is configured
    if (!GEMINI_API_KEY || GEMINI_API_KEY === "YOUR_GEMINI_API_KEY_HERE") {
      return NextResponse.json({
        reply:
          `👋 The AI assistant is offline right now. You can reach ${p.name} directly at **${p.email}**.`,
      });
    }

    // Gemini expects the conversation to start with a user turn, so drop the
    // client-side welcome message (and anything else before the first user turn).
    const firstUser = messages.findIndex((m: { role?: string }) => m?.role === "user");
    const history = (firstUser === -1 ? [] : messages.slice(firstUser)).slice(-MAX_MESSAGES);

    if (history.length === 0) {
      return NextResponse.json({ error: "No user message provided." }, { status: 400 });
    }

    const contents = history.map((msg: { role: string; content: unknown }) => ({
      role: msg.role === "assistant" || msg.role === "model" ? "model" : "user",
      parts: [{ text: String(msg.content ?? "").slice(0, MAX_CHARS) }],
    }));

    // Try modern Gemini models available in Google AI Studio (Gemini 2.5 Flash, Gemini 2.0 Flash, etc.)
    const modelsToTry = [
      "gemini-2.5-flash",
      "gemini-2.0-flash",
      "gemini-2.5-flash-lite",
    ];
    let data = null;
    let isSuccess = false;

    for (const modelName of modelsToTry) {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            system_instruction: {
              parts: [{ text: systemInstruction }],
            },
            contents: contents,
            generationConfig: {
              temperature: 0.6,
              maxOutputTokens: 250,
            },
          }),
        }
      );

      data = await response.json();
      if (response.ok) {
        isSuccess = true;
        break;
      } else {
        console.warn(
          `Attempt with model [${modelName}] failed:`,
          data?.error?.message || response.statusText
        );
      }
    }

    if (!isSuccess) {
      console.error("All Gemini API model attempts failed:", JSON.stringify(data, null, 2));
      return NextResponse.json(
        {
          reply:
            `⚠️ The AI assistant is temporarily unavailable. Please email ${p.name} directly at **${p.email}**.`,
        },
        { status: 200 }
      );
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "I'm here to answer questions about Bharath's projects, skills, and experience!";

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
