import { NextRequest, NextResponse } from "next/server";
import { extractFromNotes } from "@/lib/extract";

// Simple in-memory rate limit (best-effort per server instance).
const requestCounts = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT_WINDOW = 60_000;
const RATE_LIMIT_MAX = 15;
const MAX_NOTES_LENGTH = 6000;

/** Uses proxy headers when present; falls back for local/dev. */
function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "unknown"
  );
}

/** Returns true when request is within rate limit window. */
function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const record = requestCounts.get(ip);

  if (!record || now > record.resetAt) {
    requestCounts.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW });
    return true;
  }
  if (record.count >= RATE_LIMIT_MAX) return false;
  record.count++;
  return true;
}

/** POST /api/extract — validates input, enforces limits, returns structured extraction. */
export async function POST(request: NextRequest) {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return NextResponse.json(
      { error: "The extractor is currently unavailable — no API key configured on the server." },
      { status: 503 }
    );
  }

  const clientIp = getClientIp(request);
  if (!checkRateLimit(clientIp)) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a moment and try again." },
      { status: 429 }
    );
  }

  let body: { notes?: string };
  try {
    body = (await request.json()) as { notes?: string };
  } catch {
    return NextResponse.json({ error: "Invalid request format." }, { status: 400 });
  }

  const notes = (body.notes || "").trim();
  if (!notes) {
    return NextResponse.json({ error: "Please paste some meeting notes first." }, { status: 400 });
  }
  if (notes.length > MAX_NOTES_LENGTH) {
    return NextResponse.json(
      { error: `Notes are too long (max ${MAX_NOTES_LENGTH} characters). Try a shorter excerpt.` },
      { status: 400 }
    );
  }

  try {
    const result = await extractFromNotes(notes, apiKey);
    return NextResponse.json(result);
  } catch (err) {
    // Log server-side for debugging; return safe message to client.
    console.error("Extraction failed:", err);
    return NextResponse.json(
      { error: "The extractor hit an error processing these notes. Please try again." },
      { status: 502 }
    );
  }
}
