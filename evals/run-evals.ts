/**
 * Eval runner for the Meeting Action Extractor.
 *
 * Usage:
 *   GROQ_API_KEY=your-key npm run evals
 *
 * This does NOT grade semantic quality perfectly — it's a lightweight
 * regression check: does the extractor still surface the right owners,
 * still avoid inventing deadlines, and still separate decisions from
 * action items the way the SKILL.md demands.
 */
import fs from "fs";
import path from "path";
import { extractFromNotes } from "../src/lib/extract";

interface EvalCase {
  id: string;
  notes: string;
  expected: {
    ownersMentioned?: string[];
    minActionItems?: number;
    maxActionItems?: number;
    minDecisions?: number;
    decisionKeywords?: string[];
    deadlineShouldBeNull?: boolean;
    vagueShouldNotBecomeActionItem?: string;
    shouldHaveOpenQuestionAboutOwnership?: boolean;
    shouldHaveOpenQuestion?: boolean;
  };
}

async function main() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error("GROQ_API_KEY is not set. Aborting eval run.");
    process.exit(1);
  }

  const dataPath = path.join(__dirname, "transcripts.json");
  const cases: EvalCase[] = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

  let passed = 0;
  let failed = 0;

  for (const testCase of cases) {
    process.stdout.write(`Running ${testCase.id}... `);
    try {
      const result = await extractFromNotes(testCase.notes, apiKey);
      const issues: string[] = [];
      const { expected } = testCase;

      const allOwners = result.actionItems.map((a) => a.owner.toLowerCase());

      if (expected.ownersMentioned) {
        for (const owner of expected.ownersMentioned) {
          if (!allOwners.some((o) => o.includes(owner.toLowerCase()))) {
            issues.push(`missing expected owner "${owner}"`);
          }
        }
      }

      if (
        expected.minActionItems !== undefined &&
        result.actionItems.length < expected.minActionItems
      ) {
        issues.push(
          `expected at least ${expected.minActionItems} action items, got ${result.actionItems.length}`
        );
      }

      if (
        expected.maxActionItems !== undefined &&
        result.actionItems.length > expected.maxActionItems
      ) {
        issues.push(
          `expected at most ${expected.maxActionItems} action items, got ${result.actionItems.length}`
        );
      }

      if (
        expected.minDecisions !== undefined &&
        result.decisions.length < expected.minDecisions
      ) {
        issues.push(
          `expected at least ${expected.minDecisions} decisions, got ${result.decisions.length}`
        );
      }

      if (expected.deadlineShouldBeNull) {
        const hasInventedDeadline = result.actionItems.some(
          (a) => a.deadline !== null
        );
        if (hasInventedDeadline) {
          issues.push("expected null deadline but one was invented");
        }
      }

      if (
        expected.shouldHaveOpenQuestionAboutOwnership &&
        result.openQuestions.length === 0
      ) {
        issues.push("expected an open question about unclear ownership");
      }

      if (expected.shouldHaveOpenQuestion && result.openQuestions.length === 0) {
        issues.push("expected at least one open question");
      }

      if (issues.length === 0) {
        console.log("PASS");
        passed++;
      } else {
        console.log("FAIL");
        for (const issue of issues) console.log(`  - ${issue}`);
        failed++;
      }
    } catch (err) {
      console.log("ERROR");
      console.log(`  - ${(err as Error).message}`);
      failed++;
    }
  }

  console.log(`\n${passed}/${cases.length} passed, ${failed} failed.`);
  process.exit(failed > 0 ? 1 : 0);
}

main();
