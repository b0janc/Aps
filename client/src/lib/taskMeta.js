import { format, isBefore, startOfDay } from "date-fns";
import { id as localeID } from "date-fns/locale";

// One place for labels and colours, so lists, board, detail page and search agree.

export const TASK_STATUS = {
    TODO: { label: "To do", dot: "border border-zinc-400 dark:border-zinc-500" },
    IN_PROGRESS: { label: "Dikerjakan", dot: "bg-amber-500" },
    DONE: { label: "Selesai", dot: "bg-emerald-500" },
};
export const TASK_STATUS_ORDER = ["TODO", "IN_PROGRESS", "DONE"];

export const TASK_TYPE = {
    TASK: { label: "Tugas", className: "text-zinc-600 dark:text-zinc-400" },
    BUG: { label: "Bug", className: "text-red-600 dark:text-red-400" },
    FEATURE: { label: "Fitur", className: "text-blue-600 dark:text-blue-400" },
    IMPROVEMENT: { label: "Perbaikan", className: "text-amber-700 dark:text-amber-400" },
    OTHER: { label: "Lainnya", className: "text-violet-600 dark:text-violet-400" },
};

export const PRIORITY = {
    LOW: { label: "Rendah", bars: 1 },
    MEDIUM: { label: "Sedang", bars: 2 },
    HIGH: { label: "Tinggi", bars: 3 },
};

export const PROJECT_STATUS = {
    PLANNING: { label: "Perencanaan", dot: "bg-zinc-400" },
    ACTIVE: { label: "Aktif", dot: "bg-emerald-500" },
    ON_HOLD: { label: "Ditahan", dot: "bg-amber-500" },
    COMPLETED: { label: "Selesai", dot: "bg-zinc-900 dark:bg-zinc-100" },
    CANCELLED: { label: "Dibatalkan", dot: "bg-red-500" },
};

export const taskUrl = (task) =>
    `/dashboard/tasks/taskDetails?projectId=${task.projectId}&taskId=${task.id}`;

export const projectUrl = (projectId, tab = "tasks") =>
    `/dashboard/projects/projectsDetail?id=${projectId}&tab=${tab}`;

// Never throws on null/invalid dates (the old code crashed on tasks without a due date).
export const fmtDate = (value, pattern = "d MMM yyyy", fallback = "—") => {
    if (!value) return fallback;
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? fallback : format(d, pattern, { locale: localeID });
};

// yyyy-MM-dd for <input type="date">
export const toInputDate = (value) => {
    if (!value) return "";
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? "" : format(d, "yyyy-MM-dd");
};

export const isOverdue = (task) =>
    Boolean(task?.due_date) && task.status !== "DONE" && isBefore(new Date(task.due_date), startOfDay(new Date()));

export const apiError = (error) => error?.response?.data?.message || error?.message || "Terjadi kesalahan";

export const authHeader = async (getToken) => ({ headers: { Authorization: `Bearer ${await getToken()}` } });
