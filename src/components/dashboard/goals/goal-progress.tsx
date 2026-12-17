import { shortLabel } from "@/components/dashboard/calendar/dates";
import { periodLabel, type GoalRecord } from "@/lib/goals";
import { cn } from "@/lib/utils";

/** Calm progress display: no streaks and no failure states. */
export function GoalProgress({
  goal,
  count,
  start,
  end,
  started,
  scope,
  action,
}: {
  goal: GoalRecord;
  count: number;
  start: string;
  end: string;
  started: boolean;
  scope?: string;
  action?: React.ReactNode;
}) {
  const reached = started && count >= goal.target_count;
  const percent = Math.min(100, Math.round((count / goal.target_count) * 100));

  return (
    <div className={cn("space-y-3 rounded-xl border border-border bg-card p-4", !goal.is_active && "opacity-60")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium leading-snug">
            {goal.title}
            {!goal.is_active && <span className="ml-2 text-xs font-normal text-muted-foreground">Paused</span>}
          </p>
          <p className="text-xs text-muted-foreground">
            {periodLabel(goal.period_days)}
            {scope ? ` · ${scope}` : ""}
          </p>
        </div>
        {action}
      </div>
      <div
        role="progressbar"
        aria-label={`${goal.title} progress`}
        aria-valuemin={0}
        aria-valuemax={goal.target_count}
        aria-valuenow={Math.min(count, goal.target_count)}
        className="h-2 overflow-hidden rounded-full bg-muted"
      >
        <div className="h-full rounded-full bg-primary" style={{ width: `${percent}%` }} />
      </div>
      <p className="text-sm text-muted-foreground">
        {started ? (
          <>
            <span className="text-foreground">
              {count} of {goal.target_count}
            </span>{" "}
            · {shortLabel(start)} – {shortLabel(end)}
            {reached && " · Goal reached"}
          </>
        ) : (
          <>Starts {shortLabel(start)}</>
        )}
      </p>
    </div>
  );
}
