"use client";

import { useSyncExternalStore } from "react";
import { localToday } from "@/components/dashboard/calendar/dates";

const subscribe = () => () => {};

/** The viewer's local date. Empty on the server and during hydration, then the real date. */
export function useToday() {
  return useSyncExternalStore(subscribe, localToday, () => "");
}
