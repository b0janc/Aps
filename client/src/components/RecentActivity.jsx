import { useEffect, useState } from "react";
import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import { useSelector } from "react-redux";

const typeLabel = {
    BUG: { text: "bug", className: "text-red-600 dark:text-red-400" },
    FEATURE: { text: "fitur", className: "text-blue-600 dark:text-blue-400" },
    TASK: { text: "tugas", className: "text-zinc-600 dark:text-zinc-400" },
    IMPROVEMENT: { text: "perbaikan", className: "text-amber-700 dark:text-amber-400" },
    OTHER: { text: "lainnya", className: "text-violet-600 dark:text-violet-400" },
};

const statusStyle = {
    TODO: { label: "To do", dot: "border border-zinc-400" },
    IN_PROGRESS: { label: "Dikerjakan", dot: "bg-amber-500" },
    DONE: { label: "Selesai", dot: "bg-emerald-500" },
};

const RecentActivity = () => {
    const [tasks, setTasks] = useState([]);
    const { currentWorkspace } = useSelector((state) => state.workspace);

    useEffect(() => {
        if (!currentWorkspace) return;
        const all = currentWorkspace.projects.flatMap((project) => project.tasks);
        all.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        setTasks(all);
    }, [currentWorkspace]);

    return (
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden">
            <div className="px-5 h-12 border-b border-zinc-200 dark:border-zinc-800 flex items-center">
                <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-100">Aktivitas terakhir</h2>
            </div>

            {tasks.length === 0 ? (
                <div className="px-6 py-12">
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 max-w-sm">
                        Belum ada tugas yang dibuat atau diubah. Perubahan status dan penugasan akan tercatat di sini.
                    </p>
                </div>
            ) : (
                <ol className="divide-y divide-zinc-200 dark:divide-zinc-800 max-h-[480px] overflow-y-auto">
                    {tasks.slice(0, 20).map((task) => {
                        const type = typeLabel[task.type] || typeLabel.OTHER;
                        const status = statusStyle[task.status] || statusStyle.TODO;
                        return (
                            <li key={task.id} className="grid grid-cols-[56px_1fr_auto] items-baseline gap-4 px-5 py-3.5">
                                <time className="num text-[11px] text-zinc-400 leading-5">
                                    {format(new Date(task.updatedAt), "d MMM", { locale: localeID })}
                                    <br />
                                    {format(new Date(task.updatedAt), "HH:mm")}
                                </time>
                                <div className="min-w-0">
                                    <p className="text-sm text-zinc-900 dark:text-zinc-100 truncate">{task.title}</p>
                                    <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5">
                                        <span className={`font-mono text-[11px] ${type.className}`}>{type.text}</span>
                                        {task.assignee ? ` · ${task.assignee.name}` : ""}
                                    </p>
                                </div>
                                <span className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400 whitespace-nowrap">
                                    <span className={`size-1.5 rounded-full ${status.dot}`} />
                                    {status.label}
                                </span>
                            </li>
                        );
                    })}
                </ol>
            )}
        </section>
    );
};

export default RecentActivity;
