import { useState } from "react";
import { useSelector } from "react-redux";
import { Link, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import ProjectAnalytics from "../components/ProjectAnalytics";
import ProjectSettings from "../components/ProjectSettings";
import CreateTaskDialog from "../components/CreateTaskDialog";
import ProjectCalendar from "../components/ProjectCalendar";
import ProjectTasks from "../components/ProjectTasks";
import useProjectRole from "../lib/useProjectRole";
import { PROJECT_STATUS, fmtDate, isOverdue } from "../lib/taskMeta";

const TABS = [
    { key: "tasks", label: "Tugas" },
    { key: "calendar", label: "Kalender" },
    { key: "analytics", label: "Analisa" },
    { key: "settings", label: "Pengaturan" },
];

export default function ProjectDetail() {
    const [searchParams, setSearchParams] = useSearchParams();
    const id = searchParams.get("id");
    const activeTab = TABS.some((t) => t.key === searchParams.get("tab")) ? searchParams.get("tab") : "tasks";

    const currentWorkspace = useSelector((state) => state?.workspace?.currentWorkspace);
    const project = currentWorkspace?.projects?.find((p) => p.id === id) || null;
    const tasks = project?.tasks || [];
    const { isMember, isAdmin } = useProjectRole(project);
    const [showCreateTask, setShowCreateTask] = useState(false);

    if (!project) {
        return (
            <div className="max-w-xl mx-auto py-24">
                <p className="eyebrow mb-3">404</p>
                <h1 className="text-3xl font-semibold mb-2">Project tidak ditemukan.</h1>
                <p className="text-zinc-500 dark:text-zinc-400 mb-6">Mungkin sudah dihapus, atau ada di workspace lain.</p>
                <Link to="/dashboard/projects" className="inline-flex h-9 px-4 items-center rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-sm font-medium">
                    Ke daftar project
                </Link>
            </div>
        );
    }

    const status = PROJECT_STATUS[project.status] || PROJECT_STATUS.PLANNING;
    const counts = {
        total: tasks.length,
        done: tasks.filter((t) => t.status === "DONE").length,
        open: tasks.filter((t) => t.status !== "DONE").length,
        late: tasks.filter(isOverdue).length,
    };

    const changeTab = (key) => {
        const next = new URLSearchParams(searchParams);
        next.set("tab", key);
        setSearchParams(next);
    };

    return (
        <div className="max-w-6xl mx-auto text-zinc-900 dark:text-zinc-100">
            <nav className="text-sm text-zinc-500 mb-4">
                <Link to="/dashboard/projects" className="hover:text-zinc-900 dark:hover:text-zinc-100">Project</Link>
                <span className="mx-2">/</span>
            </nav>

            {/* Header */}
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-8">
                <div className="min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                        <span className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                            <span className={`size-1.5 rounded-full ${status.dot}`} /> {status.label}
                        </span>
                        {(project.start_date || project.end_date) && (
                            <span className="num text-xs text-zinc-500">
                                {fmtDate(project.start_date, "d MMM")} → {fmtDate(project.end_date, "d MMM yyyy")}
                            </span>
                        )}
                    </div>
                    <h1 className="text-3xl sm:text-[40px] leading-[1.05] font-semibold break-words">{project.name}</h1>
                    {project.description && <p className="text-zinc-600 dark:text-zinc-400 mt-2 max-w-2xl">{project.description}</p>}
                </div>

                {(isMember || isAdmin) && (
                    <button onClick={() => setShowCreateTask(true)} className="shrink-0 self-start md:self-auto flex items-center gap-2 pl-3 pr-4 h-10 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-sm font-medium hover:bg-blue-500 hover:text-white dark:hover:bg-blue-500 dark:hover:text-white">
                        <Plus className="size-4" /> Tugas baru
                    </button>
                )}
            </header>

            {/* Stat strip */}
            <dl className="grid grid-cols-2 sm:grid-cols-5 border-y border-zinc-900/90 dark:border-zinc-700 mb-8">
                {[
                    { label: "Progres", value: `${project.progress || 0}%`, bar: true },
                    { label: "Tugas", value: counts.total },
                    { label: "Terbuka", value: counts.open },
                    { label: "Selesai", value: counts.done },
                    { label: "Terlambat", value: counts.late, alert: counts.late > 0 },
                ].map((s, i) => (
                    <div key={s.label} className={`py-4 ${i > 0 ? "pl-4 sm:pl-5 border-l border-zinc-200 dark:border-zinc-800" : "pr-4"} ${i === 2 ? "max-sm:border-l-0 max-sm:pl-0" : ""} ${i >= 2 ? "max-sm:border-t max-sm:border-zinc-200 dark:max-sm:border-zinc-800" : ""}`}>
                        <dt className="eyebrow">{s.label}</dt>
                        <dd className={`num text-2xl sm:text-3xl font-medium mt-1.5 ${s.alert ? "text-red-600 dark:text-red-400" : ""}`}>{s.value}</dd>
                        {s.bar && <div className="h-1 bg-zinc-200 dark:bg-zinc-800 mt-2 mr-4"><div className="h-1 bg-blue-500" style={{ width: `${project.progress || 0}%` }} /></div>}
                    </div>
                ))}
            </dl>

            {/* Tabs */}
            <div role="tablist" className="flex gap-6 border-b border-zinc-200 dark:border-zinc-800 mb-6 overflow-x-auto no-scrollbar">
                {TABS.map((t) => (
                    <button
                        key={t.key}
                        role="tab"
                        aria-selected={activeTab === t.key}
                        onClick={() => changeTab(t.key)}
                        className={`relative pb-3 text-sm whitespace-nowrap ${activeTab === t.key ? "text-zinc-900 dark:text-zinc-50 font-medium after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:bg-blue-500" : "text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"}`}
                    >
                        {t.label}
                        {t.key === "tasks" && <span className="num text-xs text-zinc-400 ml-1.5">{counts.total}</span>}
                    </button>
                ))}
            </div>

            {activeTab === "tasks" && <ProjectTasks tasks={tasks} project={project} />}
            {activeTab === "analytics" && <ProjectAnalytics tasks={tasks} project={project} />}
            {activeTab === "calendar" && <ProjectCalendar tasks={tasks} />}
            {activeTab === "settings" && <ProjectSettings project={project} />}

            <CreateTaskDialog showCreateTask={showCreateTask} setShowCreateTask={setShowCreateTask} projectId={id} />
        </div>
    );
}
