import { useState, type FormEvent } from "react";
import type { CreateTaskPayload, TaskPriority } from "../types/task";
import type { DashboardTranslations } from "../utils/translations";

interface TaskFormProps {
  isSubmitting: boolean;
  translations: DashboardTranslations;
  onCreate: (payload: CreateTaskPayload) => Promise<void>;
}

export const TaskForm = ({ isSubmitting, translations, onCreate }: TaskFormProps) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [priority, setPriority] = useState<TaskPriority>("MEDIUM");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle || isSubmitting) return;

    try {
      await onCreate({
        title: trimmedTitle,
        priority,
        ...(description.trim() ? { description: description.trim() } : {})
      });
      setTitle("");
      setDescription("");
      setPriority("MEDIUM");
    } catch {
      // The dashboard presents the request error and keeps the entered task available for retry.
    }
  };

  return (
    <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-100 bg-white p-5 shadow-card sm:p-6">
      <label htmlFor="new-task-title" className="mb-2 block text-sm font-semibold text-ink">{translations.addTask}</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="new-task-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          maxLength={255}
          required
          placeholder={translations.taskTitlePlaceholder}
          className="form-input flex-1"
          disabled={isSubmitting}
        />
        <button type="submit" disabled={isSubmitting || !title.trim()} className="primary-button sm:w-auto sm:min-w-36">
          {isSubmitting ? <><span className="spinner" aria-hidden="true" />{translations.adding}</> : translations.addTask}
        </button>
      </div>
      <div className="mt-3 grid gap-3 sm:grid-cols-[minmax(0,1fr)_12rem]">
      <label htmlFor="new-task-description" className="sr-only">{translations.descriptionOptional}</label>
      <textarea
        id="new-task-description"
        value={description}
        onChange={(event) => setDescription(event.target.value)}
        maxLength={10000}
        rows={2}
        placeholder={translations.addNote}
        className="form-input resize-y"
        disabled={isSubmitting}
      />
      <label className="text-xs font-medium text-slate-500">
        <span className="mb-1.5 block">{translations.priorityLabel}</span>
        <select value={priority} onChange={(event) => setPriority(event.target.value as TaskPriority)} className="form-input py-2.5" disabled={isSubmitting}>
          <option value="HIGH">{translations.high}</option>
          <option value="MEDIUM">{translations.medium}</option>
          <option value="LOW">{translations.low}</option>
        </select>
      </label>
      </div>
    </form>
  );
};