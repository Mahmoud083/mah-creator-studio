export const PROJECT_KINDS = [
  { key: "artwork", label: "Artwork" },
  { key: "render_3d", label: "3D render" },
  { key: "video", label: "Video" },
  { key: "other", label: "Other" },
] as const;
export const PROJECT_KIND_KEYS = ["artwork", "render_3d", "video", "other"] as const;
export type ProjectKind = (typeof PROJECT_KIND_KEYS)[number];

export const PROJECT_STATUS_KEYS = ["draft", "published"] as const;
export type ProjectStatus = (typeof PROJECT_STATUS_KEYS)[number];

export const kindLabel = (key: string) => PROJECT_KINDS.find((k) => k.key === key)?.label ?? key;
