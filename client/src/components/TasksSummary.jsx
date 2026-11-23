import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { useUser } from "@clerk/clerk-react";

export default function TasksSummary() {
    const { currentWorkspace } = useSelector((state) => state.workspace);
    const { user } = useUser();
    const [tasks, setTasks] = useState([]);

    useEffect(() => {
        if (currentWorkspace) {
            setTasks(currentWorkspace.projects.flatMap((project) => project.tasks));
        }
    }, [currentWorkspace]);

    const myTasks = tasks.filter((t) => t.assigneeId === user?.id && t.status !== "DONE");
    const overdueTasks = tasks.filter((t) => t.due_date && new Date(t.due_date) < new Date() && t.status !== "DONE");
    const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS");

    const groups = [
        { title: "Terlambat", items: overdueTasks, empty: "Tidak ada yang lewat tenggat.", tone: "text-red-600 dark:text-red-400" },
        { title: "Untuk kamu", items: myTasks, empty: "Tidak ada tugas terbuka atas namamu.", tone: "text-zinc-900 dark:text-zinc-100" },
        { title: "Sedang dikerjakan", items: inProgress, empty: "Belum ada yang dimulai.", tone: "text-zinc-900 dark:text-zinc-100" },
    ];

    return (
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden">
            <div className="px-5 h-12 border-b border-zinc-200 dark:border-zinc-800 flex items-center">
                <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-100">Perlu dilihat</h2>
            </div>

            {groups.map((group) => (
                <div key={group.title} className="px-5 py-4 border-b last:border-b-0 border-zinc-200 dark:border-zinc-800">
                    <div className="flex items-baseline justify-between mb-2">
                        <h3 className="eyebrow">{group.title}</h3>
                        <span className={`num text-sm font-medium ${group.items.length ? group.tone : "text-zinc-400"}`}>
                            {group.items.length}
                        </span>
                    </div>

                    {group.items.length === 0 ? (
                        <p className="text-xs text-zinc-400 dark:text-zinc-500 py-1">{group.empty}</p>
                    ) : (
                        <ul className="space-y-0.5 -mx-2">
                            {group.items.slice(0, 3).map((task) => (
                                <li key={task.id}>
                                    <Link
                                        to={`/dashboard/tasks/taskDetails?projectId=${task.projectId}&taskId=${task.id}`}
                                        className="flex items-baseline justify-between gap-3 px-2 py-1.5 rounded hover:bg-zinc-100 dark:hover:bg-zinc-800"
                                    >
                                        <span className="text-sm text-zinc-800 dark:text-zinc-200 truncate">{task.title}</span>
                                        <span className="font-mono text-[10px] uppercase text-zinc-400 shrink-0">{task.priority}</span>
                                    </Link>
                                </li>
                            ))}
                            {group.items.length > 3 && (
                                <li className="px-2 pt-1 text-xs text-zinc-500">+{group.items.length - 3} lainnya</li>
                            )}
                        </ul>
                    )}
                </div>
            ))}
        </section>
    );
}
