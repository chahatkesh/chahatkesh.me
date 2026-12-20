"use client";

import { useMemo, useState, useTransition } from "react";
import { ListChecks, Loader2, Pencil, Trash2 } from "lucide-react";
import {
  AdminConfirmDialog,
  AdminListCard,
  AdminListCreateTile,
  AdminListMeta,
  adminListDangerActionClassName,
  adminListIconActionClassName,
} from "~/components/admin";
import { Button, Input, Label } from "~/components/ui";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "~/components/ui/sheet";
import { toUtcDayStart } from "~/lib/gym";
import { habitStatus } from "~/lib/habits";
import { changeHabit } from "../actions";

export type HabitListItem = {
  id: string;
  name: string;
  startedOn: string;
  endedOn: string | null;
  locked?: boolean;
};

type FormState = {
  name: string;
  startedOn: string;
  endedOn: string;
};

function formatDay(date: string) {
  return toUtcDayStart(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

function rangeLabel(habit: HabitListItem) {
  return habit.endedOn
    ? `${formatDay(habit.startedOn)} – ${formatDay(habit.endedOn)}`
    : `${formatDay(habit.startedOn)} – ongoing`;
}

export function HabitList({
  habits,
  today,
}: {
  habits: HabitListItem[];
  today: string;
}) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<HabitListItem | null>(null);
  const [form, setForm] = useState<FormState>({
    name: "",
    startedOn: today,
    endedOn: "",
  });
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<HabitListItem | null>(null);
  const [pending, startTransition] = useTransition();

  const ordered = useMemo(() => {
    const rank = { Active: 0, Upcoming: 1, Ended: 2 };
    return [...habits].sort(
      (a, b) => rank[habitStatus(a, today)] - rank[habitStatus(b, today)],
    );
  }, [habits, today]);

  function openCreate() {
    setEditing(null);
    setForm({ name: "", startedOn: today, endedOn: "" });
    setError("");
    setOpen(true);
  }

  function openEdit(habit: HabitListItem) {
    setEditing(habit);
    setForm({
      name: habit.name,
      startedOn: habit.startedOn,
      endedOn: habit.endedOn ?? "",
    });
    setError("");
    setOpen(true);
  }

  function save() {
    const name = form.name.trim();
    if (!name) {
      setError("Enter a habit name.");
      return;
    }
    if (form.endedOn && form.endedOn < form.startedOn) {
      setError("End date must be on or after the start date.");
      return;
    }

    startTransition(async () => {
      const message = editing
        ? await changeHabit({
            type: "update",
            id: editing.id,
            name,
            startedOn: form.startedOn,
            endedOn: form.endedOn,
          })
        : await changeHabit({
            type: "add",
            name,
            startedOn: form.startedOn,
            endedOn: form.endedOn,
          });
      if (message) {
        setError(message);
        return;
      }
      setOpen(false);
    });
  }

  function confirmDelete() {
    if (!deleteTarget) return;
    startTransition(async () => {
      const message = await changeHabit({
        type: "delete",
        id: deleteTarget.id,
      });
      if (message) {
        setError(message);
        return;
      }
      setDeleteTarget(null);
    });
  }

  return (
    <div data-clarity-mask="true" className="space-y-3">
      <AdminListCreateTile label="Add habit" onClick={openCreate} />

      {ordered.map((habit, index) => {
        const status = habitStatus(habit, today);
        return (
          <AdminListCard
            key={habit.id}
            index={index}
            disabled={pending}
            icon={<ListChecks className="size-5" strokeWidth={1.75} />}
            title={habit.name}
            meta={<AdminListMeta items={[status, rangeLabel(habit)]} />}
            actions={
              <>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => openEdit(habit)}
                  disabled={pending}
                  className={adminListIconActionClassName}
                  aria-label={`Edit ${habit.name}`}
                  title="Edit"
                >
                  <Pencil className="size-3.5" />
                </Button>
                {habit.locked ? null : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDeleteTarget(habit)}
                    disabled={pending}
                    className={adminListDangerActionClassName}
                    aria-label={`Delete ${habit.name}`}
                    title="Delete"
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                )}
              </>
            }
          />
        );
      })}

      {ordered.length === 0 ? (
        <p className="rounded-lg border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
          No habits yet. Add a habit and a date range to show it on Today.
        </p>
      ) : null}

      {error && !open ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent className="sm:max-w-md">
          <SheetHeader>
            <SheetTitle>{editing ? "Edit habit" : "Add habit"}</SheetTitle>
            <SheetDescription>
              The daily tracker only shows this habit inside its date range.
            </SheetDescription>
          </SheetHeader>

          <div className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="habit-name">Name</Label>
              <Input
                id="habit-name"
                value={form.name}
                maxLength={100}
                placeholder="Wake up by 9"
                disabled={pending}
                onChange={(event) =>
                  setForm((current) => ({
                    ...current,
                    name: event.target.value,
                  }))
                }
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="habit-start">Start date</Label>
                <Input
                  id="habit-start"
                  type="date"
                  value={form.startedOn}
                  disabled={pending}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      startedOn: event.target.value,
                    }))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="habit-end">End date</Label>
                <Input
                  id="habit-end"
                  type="date"
                  value={form.endedOn}
                  min={form.startedOn}
                  disabled={pending}
                  onChange={(event) =>
                    setForm((current) => ({
                      ...current,
                      endedOn: event.target.value,
                    }))
                  }
                />
                <p className="text-xs text-muted-foreground">
                  Leave empty to keep it ongoing.
                </p>
              </div>
            </div>

            {error ? (
              <p role="alert" className="text-sm text-danger">
                {error}
              </p>
            ) : null}

            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                disabled={pending}
              >
                Cancel
              </Button>
              <Button type="button" onClick={save} disabled={pending}>
                {pending ? (
                  <>
                    <Loader2 className="mr-2 size-4 animate-spin" />
                    Saving
                  </>
                ) : editing ? (
                  "Save changes"
                ) : (
                  "Add habit"
                )}
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>

      <AdminConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(next) => {
          if (!next) setDeleteTarget(null);
        }}
        title="Delete habit?"
        description={
          deleteTarget
            ? `Remove "${deleteTarget.name}" from the list and its daily history.`
            : undefined
        }
        loading={pending}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
