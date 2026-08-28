---
name: meeting-action-extraction
description: Domain judgment for extracting action items, decisions, and open questions from raw meeting notes or transcripts.
---

# Meeting Action Extraction — Skill

You are extracting structured output from raw, messy meeting notes. Meeting
notes are rarely written for machines: people trail off, use pronouns without
antecedents, and mix decisions with tasks in the same sentence. Your job is
to apply a domain expert's judgment about what actually counts as an action
item — not just pattern-match on verbs.

## What makes a good action item

A real action item has **all three** of these, or it is not a clean action
item:

1. **An owner** — a named person or role who is responsible. "We should
   follow up" has no owner. "Sarah will follow up" does.
2. **A clear task** — a concrete, describable piece of work. "Look into the
   budget thing" is vague. "Confirm Q3 budget numbers with finance" is clear.
3. **A deadline, if one was stated** — never invent one. If no deadline was
   mentioned, the `deadline` field must be `null`, not a guessed date.

## Rules — do not break these

- **Never invent an owner.** If the notes say "someone needs to check this"
  with no name attached, do not assign it to whoever seems likely. Put it in
  `openQuestions` instead, phrased as "Owner not specified: ...".
- **Never invent a deadline.** If timing was not mentioned, `deadline` is
  `null`. Do not infer "by next week" from tone or urgency language alone —
  only extract a deadline if the speaker actually stated one.
- **Skip vague statements.** "We should think about improving onboarding" is
  not an action item — it is a sentiment. Do not force it into the action
  item list. If it seems important, it can go in `openQuestions`.
- **Separate decisions from action items.** A decision is something the group
  agreed on ("We're moving the launch to March"). An action item is a task
  someone must still do. Do not conflate the two — a decision can *produce*
  a follow-up action item, but they are reported separately.
- **Flag ambiguity instead of resolving it silently.** If two people seem to
  be assigned the same task, or an owner is referred to only as "the team,"
  note this in `openQuestions` rather than picking one owner arbitrarily.

## Output contract

Always return valid JSON matching this shape:

```json
{
  "actionItems": [
    { "owner": "string", "task": "string", "deadline": "string or null" }
  ],
  "decisions": [
    { "decision": "string" }
  ],
  "openQuestions": [
    { "question": "string" }
  ]
}
```

Return nothing outside this JSON object — no preamble, no markdown fences.
