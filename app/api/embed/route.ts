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
    const texts = Array.isArray(body.texts) ? body.texts : [];
    const taskType =
      body.taskType === "RETRIEVAL_QUERY"
        ? "RETRIEVAL_QUERY"
        : "RETRIEVAL_DOCUMENT";

    const cleanTexts = texts
      .filter(function (text: unknown) {
        return typeof text === "string" && text.trim().length > 0;
      })
      .slice(0, 40)
      .map(function (text: string) {
        return text.slice(0, 6000);
      });

    if (!cleanTexts.length) {
      return NextResponse.json(
        { error: "No text was provided for embedding." },
        { status: 400 }
      );
    }

    const ai = new GoogleGenAI({ apiKey: apiKey });

    const response = await ai.models.embedContent({
      model: "gemini-embedding-001",
      contents: cleanTexts,
      config: {
        taskType: taskType,
        outputDimensionality: 768,
      },
    });

    const embeddings = (response.embeddings || []).map(function (item) {
      return item.values || [];
    });

    return NextResponse.json({ embeddings: embeddings });
  } catch (error) {
    console.error("PaperTrail embed error", error);
    return NextResponse.json(
      { error: "Could not create embeddings. Please try again." },
      { status: 500 }
    );
  }
}