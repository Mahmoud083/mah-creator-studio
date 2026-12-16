export const SCRIPT_STATUSES = [
  { key: "draft", label: "Draft" },
  { key: "ready", label: "Ready to film" },
  { key: "filmed", label: "Filmed" },
  { key: "published", label: "Published" },
] as const;

export const SCRIPT_STATUS_KEYS = ["draft", "ready", "filmed", "published"] as const;
export type ScriptStatus = (typeof SCRIPT_STATUS_KEYS)[number];
