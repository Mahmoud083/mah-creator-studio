export type ImportedContent = {
  hook: string | null;
  body: string | null;
  closing: string | null;
  cta: string | null;
  filming_notes: string | null;
  caption: string | null;
  hashtags: string | null;
};

type Field = keyof ImportedContent;

const LABELS: Record<string, Field> = {
  hook: "hook",
  "full script": "body",
  script: "body",
  body: "body",
  "closing message": "closing",
  closing: "closing",
  outro: "closing",
  "call to action": "cta",
  cta: "cta",
  "filming notes": "filming_notes",
  filming: "filming_notes",
  caption: "caption",
  hashtags: "hashtags",
  hashtag: "hashtags",
};

// A heading is a known label on its own line, or followed by a colon.
// "Closing the door" is NOT a heading, but "CLOSING:" and "**Closing**" are.
const HEADING =
  /^\s*(?:#{1,6}\s*)?(?:\*\*|__)?\s*(hook|full script|script|body|closing message|closing|outro|call to action|cta|filming notes|filming|caption|hashtags|hashtag)\s*(?:\*\*|__)?\s*(?:[:：]\s*(?:\*\*|__)?\s*(.*))?$/i;

function clean(lines: string[]) {
  return lines
    .join("\n")
    .replace(/^\s*(?:-{3,}|\*{3,}|_{3,})\s*$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Splits an AI reply that uses headings like "HOOK:" and "SCRIPT:" into the script fields. */
export function parseAiResponse(text: string): { content: ImportedContent; matched: number } {
  const content: ImportedContent = {
    hook: null,
    body: null,
    closing: null,
    cta: null,
    filming_notes: null,
    caption: null,
    hashtags: null,
  };
  const buckets = new Map<Field, string[]>();
  let current: string[] | null = null;
  let matched = 0;

  for (const line of text.replace(/\r\n/g, "\n").split("\n")) {
    const m = HEADING.exec(line);
    if (m) {
      const field = LABELS[m[1].toLowerCase()];
      current = buckets.get(field) ?? [];
      buckets.set(field, current);
      matched++;
      if (m[2]?.trim()) current.push(m[2].trim());
      continue;
    }
    if (current) current.push(line);
  }

  for (const [field, lines] of buckets) content[field] = clean(lines) || null;
  return { content, matched };
}
