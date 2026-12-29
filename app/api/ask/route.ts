import { GoogleGenAI } from "@google/genai";
import { NextRequest, NextResponse } from "next/server";

// Simple in-memory rate limit (per instance): 20 req/min/IP. For production scale use Upstash/Vercel KV.
const hits = new Map<string, number[]>();
function rateLimited(req: Request): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const now = Date.now();
  const arr = (hits.get(ip) || []).filter((t) => now - t < 60000);
  arr.push(now); hits.set(ip, arr);
  return arr.length > 20;
}


type Source = {
  docName: string;
  index: number;
  text: string;
  score: number;
};

export async function POST(request: NextRequest) {
  if (rateLimited(request)) return new Response(JSON.stringify({ error: "Too many requests. Slow down and try again in a minute." }), { status: 429, headers: { "Content-Type": "application/json" } });
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "GEMINI_API_KEY is missing." },
        { status: 500 }
      );
    }

    const body = await request.json();
    const question =
      typeof body.question === "string" ? body.question.trim() : "";
    const sources: Source[] = Array.isArray(body.sources)
      ? body.sources.slice(0, 6)
      : [];

    if (!question) {
      return NextResponse.json(
        { error: "Please ask a question." },
        { status: 400 }
      );
    }

    if (!sources.length) {
      return NextResponse.json(
        { error: "No document sources were provided." },
        { status: 400 }
      );
    }

    const sourceText = sources
      .map(function (source, index) {
        return [
          "SOURCE " + (index + 1),
          "Document: " + source.docName,
          "Chunk: " + (source.index + 1),
          "Similarity: " + source.score.toFixed(3),
          "Text: " + source.text.slice(0, 3500),
        ].join("\n");
      })
      .join("\n\n");

    const prompt = [
      "You are PaperTrail, a careful document assistant.",
      "Answer the user question using only the sources below.",
      "If the sources do not contain enough information, say that clearly.",
      "Do not invent facts, dates, names or numbers.",
      "Use clear markdown with short paragraphs or bullets when helpful.",
      "Refer to sources naturally, for example: According to AI Study Notes.txt...",
      "",
      "QUESTION:",
      question,
      "",
      "SOURCES:",
      sourceText,
    ].join("\n");

    const ai = new GoogleGenAI({ apiKey: apiKey });

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash-lite",
      contents: prompt,
      config: {
        temperature: 0.25,
      },
    });

    return NextResponse.json({
      answer: response.text || "I could not generate an answer.",
    });
  } catch (error) {
    console.error("PaperTrail ask error", error);
    return NextResponse.json(
      { error: "Could not answer from your documents. Please try again." },
      { status: 500 }
    );
  }
}