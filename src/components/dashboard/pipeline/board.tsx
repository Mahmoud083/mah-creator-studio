"use client";

import { useState } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { moveContentItem } from "@/lib/actions/content";
import { STAGES, STAGE_KEYS, type StageKey } from "@/lib/constants/content";
import { cn } from "@/lib/utils";
import { ItemDialog } from "./item-dialog";
import type { Brand, Item, Platform } from "./types";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const filterClass =
  "h-9 rounded-lg border border-input bg-transparent px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&>option]:bg-card";

function formatDue(due: string) {
  const [, m, d] = due.split("-");
  return `${MONTHS[Number(m) - 1] ?? ""} ${Number(d)}`;
}

function ItemCard({
  item,
  brand,
  platformLabels,
  onOpen,
}: {
  item: Item;
  brand: Brand | undefined;
  platformLabels: string[];
  onOpen: (item: Item) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  });

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn(
        "rounded-lg border border-border bg-card p-3",
        isDragging && "opacity-40",
        item.is_archived && "opacity-60",
      )}
    >
      <div className="flex items-start gap-2">
        <button
          type="button"
          aria-label={`Drag ${item.title}`}
          className="mt-0.5 cursor-grab touch-none rounded text-muted-foreground hover:text-foreground"
          {...attributes}
          {...listeners}
        >
          <GripVertical className="size-4" />
        </button>
        <button
          type="button"
          onClick={() => onOpen(item)}
          className="min-w-0 flex-1 space-y-2 text-left"
        >
          <p className="text-sm font-medium leading-snug">{item.title}</p>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <span
                aria-hidden="true"
                className="size-2 rounded-full"
                style={{ backgroundColor: brand?.accent_color ?? "#8b5cf6" }}
              />
              {brand?.name ?? "Unknown brand"}
            </span>
            {item.priority === "high" && <span className="text-destructive">High priority</span>}
            {item.priority === "low" && <span>Low priority</span>}
            {item.due_date && <span>Due {formatDue(item.due_date)}</span>}
            {item.is_archived && <span>Archived</span>}
          </div>
          {platformLabels.length > 0 && (
            <p className="text-xs text-muted-foreground">{platformLabels.join(" · ")}</p>
          )}
        </button>
      </div>
    </div>
  );
}

function Column({
  stage,
  label,
  items,
  brandById,
  platformById,
  onOpen,
}: {
  stage: StageKey;
  label: string;
  items: Item[];
  brandById: Map<string, Brand>;
  platformById: Map<string, Platform>;
  onOpen: (item: Item) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage });

  return (
    <section aria-label={label} className="w-72 shrink-0">
      <header className="mb-2 flex items-center justify-between px-1">
        <h2 className="text-sm font-medium">{label}</h2>
        <span className="text-xs text-muted-foreground">{items.length}</span>
      </header>
      <div
        ref={setNodeRef}
        className={cn(
          "min-h-24 space-y-2 rounded-xl bg-muted/40 p-2 transition-colors",
          isOver && "bg-accent/60",
        )}
      >
        <SortableContext items={items.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          {items.map((item) => (
            <ItemCard
              key={item.id}
              item={item}
              brand={brandById.get(item.brand_id)}
              platformLabels={item.platform_ids
                .map((id) => platformById.get(id)?.label)
                .filter((l): l is string => Boolean(l))}
              onOpen={onOpen}
            />
          ))}
        </SortableContext>
        {items.length === 0 && (
          <p className="px-1 py-3 text-center text-xs text-muted-foreground">Drop items here</p>
        )}
      </div>
    </section>
  );
}

export function PipelineBoard({
  initialItems,
  brands,
  platforms,
}: {
  initialItems: Item[];
  brands: Brand[];
  platforms: Platform[];
}) {
  const [items, setItems] = useState(initialItems);
  const [prevInitial, setPrevInitial] = useState(initialItems);
  if (initialItems !== prevInitial) {
    setPrevInitial(initialItems);
    setItems(initialItems);
  }

  const [brandFilter, setBrandFilter] = useState("all");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [showArchived, setShowArchived] = useState(false);
  const [editing, setEditing] = useState<Item | "new" | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [moveError, setMoveError] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const brandById = new Map(brands.map((b) => [b.id, b]));
  const platformById = new Map(platforms.map((p) => [p.id, p]));

  const visible = items.filter(
    (i) =>
      (showArchived || !i.is_archived) &&
      (brandFilter === "all" || i.brand_id === brandFilter) &&
      (platformFilter === "all" || i.platform_ids.includes(platformFilter)),
  );
  const byStage = Object.fromEntries(
    STAGE_KEYS.map((k) => [
      k,
      visible.filter((i) => i.stage === k).sort((a, b) => a.position - b.position),
    ]),
  ) as Record<StageKey, Item[]>;

  const activeItem = activeId ? items.find((i) => i.id === activeId) : undefined;

  async function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;

    const moving = items.find((i) => i.id === String(active.id));
    if (!moving) return;

    const overId = String(over.id);
    let targetStage: StageKey;
    let overItem: Item | undefined;

    if ((STAGE_KEYS as readonly string[]).includes(overId)) {
      targetStage = overId as StageKey;
    } else {
      overItem = items.find((i) => i.id === overId);
      if (!overItem || overItem.id === moving.id) return;
      targetStage = overItem.stage;
    }

    const others = byStage[targetStage].filter((i) => i.id !== moving.id);
    let index = others.length;
    if (overItem) {
      const overIndex = others.findIndex((i) => i.id === overItem.id);
      const dragged = active.rect.current.translated;
      const below = dragged ? dragged.top > over.rect.top + over.rect.height / 2 : false;
      index = overIndex + (below ? 1 : 0);
    }

    const originalIndex = byStage[moving.stage].findIndex((i) => i.id === moving.id);
    if (targetStage === moving.stage && index === originalIndex) return;

    const prev = others[index - 1]?.position;
    const next = others[index]?.position;
    let position: number;
    if (prev !== undefined && next !== undefined) position = (prev + next) / 2;
    else if (prev !== undefined) position = prev + 1000;
    else if (next !== undefined) position = next - 1000;
    else position = 1000;

    const snapshot = items;
    setMoveError(null);
    setItems(items.map((i) => (i.id === moving.id ? { ...i, stage: targetStage, position } : i)));

    try {
      const result = await moveContentItem(moving.id, targetStage, position);
      if (result.error) {
        setItems(snapshot);
        setMoveError(result.error);
      }
    } catch {
      setItems(snapshot);
      setMoveError("Could not move the card. Check your connection and try again.");
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <select
          aria-label="Filter by brand"
          value={brandFilter}
          onChange={(e) => setBrandFilter(e.target.value)}
          className={filterClass}
        >
          <option value="all">All brands</option>
          {brands.map((b) => (
            <option key={b.id} value={b.id}>
              {b.name}
            </option>
          ))}
        </select>
        <select
          aria-label="Filter by platform"
          value={platformFilter}
          onChange={(e) => setPlatformFilter(e.target.value)}
          className={filterClass}
        >
          <option value="all">All platforms</option>
          {platforms.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={showArchived}
            onChange={(e) => setShowArchived(e.target.checked)}
            className="size-4"
          />
          Show archived
        </label>
        <Button className="ml-auto gap-2" onClick={() => setEditing("new")}>
          <Plus className="size-4" />
          New item
        </Button>
      </div>

      {moveError && (
        <p role="alert" className="text-sm text-destructive">
          {moveError}
        </p>
      )}

      {items.length === 0 && (
        <p className="text-sm text-muted-foreground">
          Nothing here yet. Click New item to add your first idea.
        </p>
      )}

      <DndContext
        id="pipeline-dnd"
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={(e) => setActiveId(String(e.active.id))}
        onDragCancel={() => setActiveId(null)}
        onDragEnd={(e) => void handleDragEnd(e)}
      >
        <div className="flex items-start gap-4 overflow-x-auto pb-4">
          {STAGES.map((s) => (
            <Column
              key={s.key}
              stage={s.key}
              label={s.label}
              items={byStage[s.key]}
              brandById={brandById}
              platformById={platformById}
              onOpen={setEditing}
            />
          ))}
        </div>
        <DragOverlay>
          {activeItem ? (
            <div className="w-72 rounded-lg border border-border bg-card p-3 shadow-lg">
              <p className="text-sm font-medium">{activeItem.title}</p>
              <p className="text-xs text-muted-foreground">
                {brandById.get(activeItem.brand_id)?.name}
              </p>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      {editing && (
        <ItemDialog
          key={editing === "new" ? "new" : editing.id}
          item={editing === "new" ? null : editing}
          brands={brands}
          platforms={platforms}
          defaultBrandId={brandFilter !== "all" ? brandFilter : (brands[0]?.id ?? "")}
          onClose={() => setEditing(null)}
        />
      )}
    </div>
  );
}
