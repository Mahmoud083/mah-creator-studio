"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Brand } from "@/components/dashboard/pipeline/types";
import { parseAiResponse, type ImportedContent } from "@/lib/ai-response";
import { VIDEO_TYPES } from "@/lib/constants/content";

export type BrandOption = Brand & { description?: string | null };

const areaClass =
  "flex w-full rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50";

export function AiPromptHelper({
  brands,
  onImport,
}: {
  brands: BrandOption[];
  onImport: (content: ImportedContent, matched: number) => void;
}) {
  // None of these fields have a name, so they are never saved with the script.
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("");
  const [language, setLanguage] = useState("English");
  const [length, setLength] = useState("");
  const [prompt, setPrompt] = useState("");
  const [pasted, setPasted] = useState("");
  const [message, setMessage] = useState<string | null>(null);

  async function generate(form: HTMLFormElement | null) {
    if (!form) return;
    const fd = new FormData(form);
    const brand = brands.find((b) => b.id === String(fd.get("brand_id")));
    const typeLabel = VIDEO_TYPES.find((t) => t.key === String(fd.get("video_type")))?.label;
    const title = String(fd.get("title") ?? "").trim();
    const voice = tone.trim() || brand?.description?.trim() || "";

    const lines = [
      `You are a scriptwriter for a creator brand called "${brand?.name ?? "my channel"}".`,
      brand?.description ? `About the brand: ${brand.description}` : "",
      voice ? `Voice and tone: ${voice}` : "",
      `Language: ${language.trim() || "English"}`,
      "",
      `Write a script for ${typeLabel ? `a ${typeLabel.toLowerCase()}` : "a video"}${
        length.trim() ? ` of about ${length.trim()}` : ""
      }.`,
      `Topic: ${topic.trim() || title || "[describe the idea here]"}`,
      "",
      "Rules:",
      "- Open with a strong hook.",
      "- Write the full script the way it will be spoken aloud, in short, natural sentences.",
      "- Avoid cliches and filler.",
      "- Do not invent facts, statistics or quotes.",
      "- Finish with a closing message, and a call to action only if it fits.",
      "",
      "Reply as plain text, using exactly these headings, each on its own line and followed by a colon:",
      "HOOK:",
      "SCRIPT:",
      "CLOSING:",
      "CTA:",
      "FILMING NOTES:",
      "CAPTION:",
      "HASHTAGS:",
    ];
    const text = lines.filter((l, i) => l !== "" || lines[i - 1] !== "").join("\n");
    setPrompt(text);

    try {
      await navigator.clipboard.writeText(text);
      setMessage("Prompt copied. Paste it into your AI assistant.");
    } catch {
      setMessage("Could not copy automatically. Select the prompt below and copy it.");
    }
  }

  function fill() {
    const text = pasted.trim();
    if (!text) {
      setMessage("Paste the AI reply first.");
      return;
    }
    const { content, matched } = parseAiResponse(text);
    if (matched === 0) {
      onImport({ ...content, body: text }, 0);
      setMessage("No headings found, so everything went into Full script.");
      return;
    }
    onImport(content, matched);
    setMessage(null);
  }

  return (
    <details className="rounded-lg border border-border p-4">
      <summary className="cursor-pointer text-sm font-medium">AI prompt helper</summary>
      <div className="mt-4 space-y-4">
        <p className="text-sm text-muted-foreground">
          Builds a ready-to-paste prompt from this script&apos;s brand and type. Nothing is sent
          anywhere. You paste it into your own AI tool, then paste the reply back here.
        </p>

        <div className="space-y-2">
          <Label htmlFor="ai-topic">Topic or idea</Label>
          <Input
            id="ai-topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Leave empty to use the title"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="ai-length">Target length</Label>
            <Input
              id="ai-length"
              value={length}
              onChange={(e) => setLength(e.target.value)}
              placeholder="e.g. 45 seconds"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="ai-language">Language</Label>
            <Input
              id="ai-language"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="ai-tone">Voice and tone</Label>
          <textarea
            id="ai-tone"
            value={tone}
            onChange={(e) => setTone(e.target.value)}
            rows={2}
            placeholder="Leave empty to use the brand description"
            className={areaClass}
          />
        </div>

        <Button type="button" variant="outline" onClick={(e) => void generate(e.currentTarget.form)}>
          Copy prompt
        </Button>

        {prompt && (
          <textarea
            readOnly
            aria-label="Generated prompt"
            value={prompt}
            rows={10}
            className={`${areaClass} font-mono text-xs`}
          />
        )}

        <div className="space-y-2 border-t border-border pt-4">
          <Label htmlFor="ai-pasted">Paste the AI reply</Label>
          <textarea
            id="ai-pasted"
            value={pasted}
            onChange={(e) => setPasted(e.target.value)}
            rows={6}
            className={areaClass}
          />
          <Button type="button" variant="outline" onClick={fill}>
            Fill the fields below
          </Button>
          <p className="text-xs text-muted-foreground">
            This replaces the writing fields below. Nothing is saved until you click Save, and
            your earlier text stays in the revision history.
          </p>
        </div>

        {message && (
          <p role="status" className="text-sm text-muted-foreground">
            {message}
          </p>
        )}
      </div>
    </details>
  );
}
