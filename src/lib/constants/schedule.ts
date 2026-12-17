export const SCHEDULE_STATUSES = [
  { key: "planned", label: "Planned" },
  { key: "published", label: "Published" },
  { key: "skipped", label: "Skipped" },
] as const;
export const SCHEDULE_STATUS_KEYS = ["planned", "published", "skipped"] as const;
export type ScheduleStatus = (typeof SCHEDULE_STATUS_KEYS)[number];
