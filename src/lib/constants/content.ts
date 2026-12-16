export const STAGES = [
  { key: "idea", label: "Idea" },
  { key: "scripting", label: "Scripting" },
  { key: "ready_to_film", label: "Ready to Film" },
  { key: "filming", label: "Filming" },
  { key: "editing", label: "Editing" },
  { key: "scheduled", label: "Scheduled" },
  { key: "published", label: "Published" },
] as const;

export const STAGE_KEYS = [
  "idea",
  "scripting",
  "ready_to_film",
  "filming",
  "editing",
  "scheduled",
  "published",
] as const;
export type StageKey = (typeof STAGE_KEYS)[number];

export const PRIORITIES = ["low", "medium", "high"] as const;
export type Priority = (typeof PRIORITIES)[number];

export const VIDEO_TYPES = [
  { key: "short", label: "Short / Reel / TikTok" },
  { key: "long_form", label: "Long-form video" },
  { key: "post", label: "Image post" },
  { key: "other", label: "Other" },
] as const;
export const VIDEO_TYPE_KEYS = ["short", "long_form", "post", "other"] as const;
