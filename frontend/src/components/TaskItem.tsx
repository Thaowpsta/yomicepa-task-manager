import { useState, type FormEvent } from "react";
import type { Task, TaskPriority, UpdateTaskPayload } from "../types/task";
import type { DashboardTranslations } from "../utils/translations";

interface TaskItemProps {
  task: Task;
  isBusy: boolean;
  translations: DashboardTranslations;
  onToggle: (task: Task) => void;
  onUpdate: (task: Task, payload: UpdateTaskPayload) => Promise<void>;
  onDelete: (task: Task) => void;
}

export const TaskItem = ({ task, isBusy, translations, onToggle, onUpdate, onDelete }: TaskItemProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description ?? "");
  const [priority, setPriority] = useState<TaskPriority>(task.priority);

  const beginEditing = (): void => {
    setTitle(task.title);
    setDescription(task.description ?? "");
    setPriority(task.priority);
    setIsEditing(true);
  };

const handleSave = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle || isBusy) return;

    const trimmedDescription = description.trim();
    const payload: UpdateTaskPayload = {
      title: trimmedTitle,
      description: trimmedDescription || null,
      priority
    };
    try {
      await onUpdate(task, payload);
      setIsEditing(false);
    } catch {
      // Keep the edit form open so the user can retry or cancel after the error banner appears.
    }
  };
  return (
    <li className={`rounded-2xl border bg-white p-4 transition sm:p-5 ${task.isCompleted ? "border-slate-100 opacity-75" : "border-slate-100 shadow-sm"}`}>
      {isEditing ? (
        <form onSubmit={handleSave} className="space-y-3">
          <label htmlFor={`title-${task.id}`} className="sr-only">{translations.editTitle}</label>
          <input id={`title-${task.id}`} value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={255} className="form-input" disabled={isBusy} />
          <label htmlFor={`description-${task.id}`} className="sr-only">{translations.editDescription}</label>
          <textarea id={`description-${task.id}`} value={description} onChange={(event) => setDescription(event.target.value)} rows={2} maxLength={10000} placeholder={translations.descriptionOptional} className="form-input resize-y" disabled={isBusy} />
          <label className="block text-xs font-medium text-slate-500">
            <span className="mb-1.5 block">{translations.priorityLabel}</span>
            <select value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)} className="form-input py-2.5" disabled={isBusy}>
              <option value="HIGH">{translations.high}</option>
              <option value="MEDIUM">{translations.medium}</option>
              <option value="LOW">{translations.low}</option>
            </select>
          </label>
          <div className="flex flex-wrap justify-end gap-2">
            <button type="button" disabled={isBusy} onClick={() => setIsEditing(false)} className="secondary-button">{translations.cancel}</button>
            <button type="submit" disabled={isBusy || !title.trim()} className="small-primary-button">{isBusy ? translations.saving : translations.saveChanges}</button>
          </div>
        </form>
      ) : (
        <div className="flex items-start gap-3">
          <button
            type="button"
            aria-label={`${task.isCompleted ? translations.markIncomplete : translations.markComplete}: ${task.title}`}
            aria-pressed={task.isCompleted}
            disabled={isBusy}
            onClick={() => onToggle(task)}
            className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border transition focus:outline-none focus:ring-4 focus:ring-moss/15 disabled:opacity-50 ${task.isCompleted ? "border-moss bg-moss text-white" : "border-slate-300 text-transparent hover:border-moss"}`}
          >
            <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" aria-hidden="true"><path d="m3 8 3.2 3.2L13 4.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </button>
          <div className="min-w-0 flex-1">
            <p className={`break-words font-medium ${task.isCompleted ? "text-slate-400 line-through" : "text-ink"}`}>{task.title}</p>
            {task.description && <p className="mt-1 whitespace-pre-wrap break-words text-sm leading-6 text-slate-500">{task.description}</p>}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${task.priority === "HIGH" ? "bg-red-50 text-red-700" : task.priority === "LOW" ? "bg-slate-100 text-slate-600" : "bg-amber-50 text-amber-700"}`}>{translations[task.priority.toLowerCase() as "high" | "medium" | "low"]}</span>
              <span className="text-xs text-slate-400">{task.isCompleted ? translations.completed : translations.inProgress}</span>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-1">
            <button type="button" disabled={isBusy} onClick={beginEditing} aria-label={`${translations.edit} ${task.title}`} className="icon-button">{translations.edit}</button>
            <button type="button" disabled={isBusy} onClick={() => onDelete(task)} aria-label={`${translations.delete} ${task.title}`} className="icon-button-danger">{translations.delete}</button>
          </div>
        </div>
      )}
    </li>
  );
};