import fs from "fs";
import path from "path";

export interface ActionItem {
  owner: string;
  task: string;
  deadline: string | null;
}

export interface Decision {
  decision: string;
}

export interface OpenQuestion {
  question: string;
}

export interface ExtractionResult {
  actionItems: ActionItem[];
  decisions: Decision[];
  openQuestions: OpenQuestion[];
}

const GROQ_BASE_URL = "https://api.groq.com/openai/v1";
const GROQ_MODEL = "openai/gpt-oss-120b";

let cachedSkill: string | null = null;

export function loadSkill(): string {
  if (cachedSkill) return cachedSkill;
  const skillPath = path.join(process.cwd(), "SKILL.md");
  cachedSkill = fs.readFileSync(skillPath, "utf-8");
  return cachedSkill;
}

export async function extractFromNotes(
  notes: string,
  apiKey: string
): Promise<ExtractionResult> {
  const systemPrompt = loadSkill();

  const response = await fetch(`${GROQ_BASE_URL}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: GROQ_MODEL,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: notes },
      ],
      max_tokens: 1500,
      temperature: 0.2,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Groq API error (${response.status}): ${errText}`);
  }

  const data = await response.json();
  const content = data.choices?.[0]?.message?.content;

  if (!content) {
    throw new Error("Groq API returned an empty response.");
  }

  let parsed: ExtractionResult;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error("Could not parse model output as JSON.");
  }

  return {
    actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
    decisions: Array.isArray(parsed.decisions) ? parsed.decisions : [],
    openQuestions: Array.isArray(parsed.openQuestions)
      ? parsed.openQuestions
      : [],
  };
}
