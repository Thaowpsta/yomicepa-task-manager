import { useCallback, useEffect, useMemo, useState } from "react";
import { createTask, deleteTask, listTasks, toggleTaskCompletion, updateTask } from "../api/tasksApi";
import { useAuth } from "../auth/useAuth";
import { BrandMark } from "../components/BrandMark";
import { TaskForm } from "../components/TaskForm";
import { TaskItem } from "../components/TaskItem";
import type { CreateTaskPayload, Task, TaskPriority, UpdateTaskPayload } from "../types/task";
import type { LanguagePreference, ThemePreference } from "../types/preferences";
import { getDashboardTranslations } from "../utils/translations";

const getErrorMessage = (error: unknown, fallback: string): string => {
  if (typeof error === "object" && error !== null && "response" in error) {
    const response = error.response;
    if (typeof response === "object" && response !== null && "data" in response) {
      const data = response.data;
      if (typeof data === "object" && data !== null && "error" in data) {
        const apiError = data.error;
        if (typeof apiError === "object" && apiError !== null && "message" in apiError && typeof apiError.message === "string") {
          return apiError.message;
        }
      }
    }
  }
  return fallback;
};

export const TaskDashboardPage = () => {
  const { user, logout, preferences, updatePreferences } = useAuth();
  const translations = getDashboardTranslations(preferences.language);
  const displayName = user?.fullName || user?.email.split("@")[0] || "there";
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreating, setIsCreating] = useState(false);
  const [busyTaskIds, setBusyTaskIds] = useState<Set<string>>(() => new Set());
  const [errorMessage, setErrorMessage] = useState("");
  const [loadError, setLoadError] = useState("");
  const [searchText, setSearchText] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<TaskPriority | "ALL">("ALL");
  const [sortBy, setSortBy] = useState<"createdAt" | "updatedAt" | "priority">("createdAt");
  const [isSavingPreferences, setIsSavingPreferences] = useState(false);

  const filteredTasks = useMemo(() => {
    const normalizedSearch = searchText.trim().toLocaleLowerCase();
    return tasks
      .filter((task) => priorityFilter === "ALL" || task.priority === priorityFilter)
      .filter((task) => !normalizedSearch || task.title.toLocaleLowerCase().includes(normalizedSearch))
      .sort((first, second) => {
        if (sortBy === "priority") {
          const priorityRank: Record<TaskPriority, number> = { HIGH: 0, MEDIUM: 1, LOW: 2 };
          return priorityRank[first.priority] - priorityRank[second.priority];
        }
        return new Date(second[sortBy]).getTime() - new Date(first[sortBy]).getTime();
      });
  }, [tasks, searchText, priorityFilter, sortBy]);

  const savePreference = async (payload: { theme?: ThemePreference; language?: LanguagePreference }): Promise<void> => {
    setIsSavingPreferences(true);
    setErrorMessage("");
    try {
      await updatePreferences(payload);
    } catch (error: unknown) {
      setErrorMessage(`${translations.settingsError} ${getErrorMessage(error, translations.retry)}`);
    } finally {
      setIsSavingPreferences(false);
    }
  };

  const loadTasks = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    setLoadError("");
    setErrorMessage("");
    try {
      setTasks(await listTasks());
    } catch (error: unknown) {
      setLoadError(`${translations.loadError} ${getErrorMessage(error, translations.retry)}`);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const markTaskBusy = (taskId: string): void => {
    setBusyTaskIds((currentIds) => new Set(currentIds).add(taskId));
  };

  const clearTaskBusy = (taskId: string): void => {
    setBusyTaskIds((currentIds) => {
      const nextIds = new Set(currentIds);
      nextIds.delete(taskId);
      return nextIds;
    });
  };

  const handleCreate = async (payload: CreateTaskPayload): Promise<void> => {
    if (isCreating) return;
    setIsCreating(true);
    setErrorMessage("");
    const temporaryId = `pending-${Date.now()}`;
    const optimisticTask: Task = {
      id: temporaryId,
      userId: user?.id ?? "",
      title: payload.title,
      description: payload.description ?? null,
      priority: payload.priority ?? "MEDIUM",
      isCompleted: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    setTasks((currentTasks) => [optimisticTask, ...currentTasks]);
    try {
      const createdTask = await createTask(payload);
      setTasks((currentTasks) => currentTasks.map((task) => task.id === temporaryId ? createdTask : task));
    } catch (error: unknown) {
      setTasks((currentTasks) => currentTasks.filter((task) => task.id !== temporaryId));
      setErrorMessage(`${translations.addError} ${getErrorMessage(error, translations.retry)}`);
      throw error;
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggle = async (task: Task): Promise<void> => {
    if (busyTaskIds.has(task.id)) return;
    markTaskBusy(task.id);
    setErrorMessage("");
    setTasks((currentTasks) => currentTasks.map((item) => item.id === task.id
      ? { ...item, isCompleted: !item.isCompleted }
      : item));
    try {
      const updatedTask = await toggleTaskCompletion(task.id);
      setTasks((currentTasks) => currentTasks.map((item) => item.id === task.id ? updatedTask : item));
    } catch (error: unknown) {
      setTasks((currentTasks) => currentTasks.map((item) => item.id === task.id ? task : item));
      setErrorMessage(`${translations.toggleError} ${getErrorMessage(error, translations.retry)}`);
    } finally {
      clearTaskBusy(task.id);
    }
  };

  const handleUpdate = async (task: Task, payload: UpdateTaskPayload): Promise<void> => {
    if (busyTaskIds.has(task.id)) return;
    markTaskBusy(task.id);
    setErrorMessage("");
    const optimisticTask = { ...task, ...payload, updatedAt: new Date().toISOString() };
    setTasks((currentTasks) => currentTasks.map((item) => item.id === task.id ? optimisticTask : item));
    try {
      const updatedTask = await updateTask(task.id, payload);
      setTasks((currentTasks) => currentTasks.map((item) => item.id === task.id ? updatedTask : item));
    } catch (error: unknown) {
      setTasks((currentTasks) => currentTasks.map((item) => item.id === task.id ? task : item));
      setErrorMessage(`${translations.updateError} ${getErrorMessage(error, translations.retry)}`);
      throw error;
    } finally {
      clearTaskBusy(task.id);
    }
  };

  const handleDelete = async (task: Task): Promise<void> => {
    if (busyTaskIds.has(task.id) || !window.confirm(`${translations.deleteConfirm}\n\n${task.title}`)) return;
    markTaskBusy(task.id);
    setErrorMessage("");
    const taskIndex = tasks.findIndex((item) => item.id === task.id);
    setTasks((currentTasks) => currentTasks.filter((item) => item.id !== task.id));
    try {
      await deleteTask(task.id);
    } catch (error: unknown) {
      setTasks((currentTasks) => {
        if (currentTasks.some((item) => item.id === task.id)) return currentTasks;
        const restoredTasks = [...currentTasks];
        restoredTasks.splice(Math.max(0, Math.min(taskIndex, restoredTasks.length)), 0, task);
        return restoredTasks;
      });
      setErrorMessage(`${translations.deleteError} ${getErrorMessage(error, translations.retry)}`);
    } finally {
      clearTaskBusy(task.id);
    }
  };

  return (
    <main className="min-h-screen bg-paper text-ink">
      <header className="border-b border-black/[0.06] bg-white/80">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5 sm:px-10">
          <BrandMark variant="dark" />
          <div className="flex items-center gap-2 sm:gap-3">
            <label className="sr-only" htmlFor="theme-select">{translations.theme}</label>
            <select id="theme-select" aria-label={translations.theme} value={preferences.theme} disabled={isSavingPreferences} onChange={(event) => void savePreference({ theme: event.target.value as ThemePreference })} className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
              <option value="LIGHT">☀ {translations.light}</option>
              <option value="DARK">☾ {translations.dark}</option>
            </select>
            <label className="sr-only" htmlFor="language-select">{translations.language}</label>
            <select id="language-select" aria-label={translations.language} value={preferences.language} disabled={isSavingPreferences} onChange={(event) => void savePreference({ language: event.target.value as LanguagePreference })} className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs text-slate-600">
              <option value="EN">{translations.english}</option>
              <option value="AR">{translations.arabic}</option>
            </select>
            <button type="button" onClick={logout} className="rounded-full border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-moss hover:text-moss">{translations.signOut}</button>
          </div>
        </div>
      </header>
      <section className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-24">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-moss">{translations.yourSpace}</p>
        <h1 className="mt-4 font-display text-4xl tracking-tight sm:text-6xl">{translations.welcome}, {displayName}</h1>
        <p className="mt-4 max-w-xl text-base leading-7 text-slate-500">{translations.intro}</p>

        <div className="mt-10 space-y-6">
          {errorMessage && (
            <div role="alert" className="flex flex-col gap-3 rounded-2xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between">
              <p>{errorMessage}</p>
            </div>
          )}

          <TaskForm isSubmitting={isCreating} translations={translations} onCreate={handleCreate} />

          <section aria-labelledby="task-list-heading">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="task-list-heading" className="font-display text-2xl">{translations.yourTasks}</h2>
              {!isLoading && <span className="rounded-full bg-sage px-3 py-1 text-xs font-medium text-moss">{filteredTasks.length} {filteredTasks.length === 1 ? translations.task : translations.tasks}</span>}
            </div>

            <div className="mb-5 grid gap-3 rounded-2xl border border-slate-100 bg-white p-4 sm:grid-cols-3">
              <label className="text-xs font-medium text-slate-500 sm:col-span-1">
                <span className="sr-only">{translations.search}</span>
                <input type="search" value={searchText} onChange={(event) => setSearchText(event.target.value)} placeholder={translations.search} className="form-input py-2.5" />
              </label>
              <label className="text-xs font-medium text-slate-500">
                <span className="sr-only">{translations.filterPriority}</span>
                <select value={priorityFilter} onChange={(event) => setPriorityFilter(event.target.value as TaskPriority | "ALL")} className="form-input py-2.5">
                  <option value="ALL">{translations.allPriorities}</option>
                  <option value="HIGH">{translations.high}</option>
                  <option value="MEDIUM">{translations.medium}</option>
                  <option value="LOW">{translations.low}</option>
                </select>
              </label>
              <label className="text-xs font-medium text-slate-500">
                <span className="sr-only">{translations.sortBy}</span>
                <select value={sortBy} onChange={(event) => setSortBy(event.target.value as typeof sortBy)} className="form-input py-2.5">
                  <option value="createdAt">{translations.createdNewest}</option>
                  <option value="updatedAt">{translations.editedNewest}</option>
                  <option value="priority">{translations.priority}</option>
                </select>
              </label>
            </div>

            {isLoading ? (
              <div role="status" className="rounded-2xl border border-slate-100 bg-white px-6 py-12 text-center text-sm text-slate-500">
                <span className="mx-auto mb-3 block h-6 w-6 animate-spin rounded-full border-2 border-moss/20 border-t-moss" aria-hidden="true" />
                {translations.loading}
              </div>
            ) : loadError ? (
              <div role="alert" className="rounded-2xl border border-red-100 bg-red-50 px-6 py-10 text-center">
                <p className="text-sm text-red-800">{loadError}</p>
                <button type="button" onClick={() => void loadTasks()} className="mt-4 rounded-full bg-white px-4 py-2 text-sm font-semibold text-moss shadow-sm transition hover:bg-sage">{translations.retry}</button>
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-moss/25 bg-white/60 px-8 py-14 text-center">
                <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-sage text-moss" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6"><path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                </span>
                <h3 className="mt-5 font-display text-2xl">{translations.emptyTitle}</h3>
                <p className="mt-2 text-sm text-slate-500">{translations.emptyDescription}</p>
              </div>
            ) : (
              <ul className="space-y-3" aria-live="polite">
                {filteredTasks.map((task) => (
                  <TaskItem
                    key={task.id}
                    task={task}
                    translations={translations}
                    isBusy={busyTaskIds.has(task.id) || task.id.startsWith("pending-")}
                    onToggle={(selectedTask) => void handleToggle(selectedTask)}
                    onUpdate={handleUpdate}
                    onDelete={(selectedTask) => void handleDelete(selectedTask)}
                  />
                ))}
              </ul>
            )}
          </section>
        </div>
      </section>
    </main>
  );
};