import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { useState, useMemo } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import { Columns3, List, Trash2, X } from "lucide-react";
import { deleteTask, updateTask } from "../features/workspaceSlice";
import api from "../configs/api";
import useProjectRole from "../lib/useProjectRole";
import {
    PRIORITY, TASK_STATUS, TASK_STATUS_ORDER, TASK_TYPE,
    apiError, authHeader, fmtDate, isOverdue, taskUrl,
} from "../lib/taskMeta";

const EMPTY_FILTERS = { status: "", type: "", priority: "", assignee: "", q: "" };

const selectClass =
    "h-8 pl-2.5 pr-7 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm text-zinc-800 dark:text-zinc-200 outline-none focus:border-zinc-900 dark:focus:border-zinc-400";

const PriorityBars = ({ priority }) => {
    const bars = PRIORITY[priority]?.bars || 0;
    return (
        <span className="inline-flex items-end gap-[2px] h-3" title={`Prioritas ${PRIORITY[priority]?.label || "-"}`}>
            {[1, 2, 3].map((i) => (
                <span
                    key={i}
                    className={`w-[3px] ${i === 1 ? "h-1.5" : i === 2 ? "h-2.5" : "h-3"} ${i <= bars ? (bars === 3 ? "bg-blue-500" : "bg-zinc-700 dark:bg-zinc-300") : "bg-zinc-200 dark:bg-zinc-700"}`}
                />
            ))}
        </span>
    );
};

const Avatar = ({ user, size = "size-5" }) =>
    user?.image ? (
        <img src={user.image} alt="" className={`${size} rounded-full object-cover`} />
    ) : (
        <span className={`${size} rounded-full bg-zinc-200 dark:bg-zinc-700 text-[10px] font-semibold flex items-center justify-center`}>
            {user?.name?.[0]?.toUpperCase() || "?"}
        </span>
    );

const DueDate = ({ task }) => {
    if (!task.due_date) return <span className="text-zinc-400">—</span>;
    const late = isOverdue(task);
    return (
        <span className={`num text-xs ${late ? "text-red-600 dark:text-red-400 font-semibold" : "text-zinc-500 dark:text-zinc-400"}`}>
            {fmtDate(task.due_date, "d MMM")}
            {late && " · telat"}
        </span>
    );
};

const ProjectTasks = ({ tasks, project }) => {
    const { getToken } = useAuth();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const { canManage } = useProjectRole(project);

    const view = searchParams.get("view") === "board" ? "board" : "list";
    const setView = (v) => {
        const next = new URLSearchParams(searchParams);
        next.set("view", v);
        setSearchParams(next, { replace: true });
    };

    const [selectedTasks, setSelectedTasks] = useState([]);
    const [filters, setFilters] = useState(EMPTY_FILTERS);
    const [dragOver, setDragOver] = useState(null);

    const assigneeList = useMemo(
        () => Array.from(new Set(tasks.map((t) => t.assignee?.name).filter(Boolean))),
        [tasks]
    );

    const filteredTasks = useMemo(() => {
        const q = filters.q.trim().toLowerCase();
        return tasks.filter((task) => {
            const { status, type, priority, assignee } = filters;
            return (
                (!status || task.status === status) &&
                (!type || task.type === type) &&
                (!priority || task.priority === priority) &&
                (!assignee || task.assignee?.name === assignee) &&
                (!q || task.title.toLowerCase().includes(q) || task.description?.toLowerCase().includes(q))
            );
        });
    }, [filters, tasks]);

    const hasFilters = Object.values(filters).some(Boolean);
    const setFilter = (name, value) => setFilters((prev) => ({ ...prev, [name]: value }));

    // Optimistic: the UI moves first, and rolls back if the API refuses.
    const handleStatusChange = async (taskId, newStatus) => {
        const original = tasks.find((t) => t.id === taskId);
        if (!original || original.status === newStatus) return;

        dispatch(updateTask({ ...original, status: newStatus }));
        try {
            const { data } = await api.put(`/api/tasks/${taskId}`, { status: newStatus }, await authHeader(getToken));
            dispatch(updateTask({ task: data.task, progress: data.progress }));
        } catch (error) {
            dispatch(updateTask(original));
            toast.error(apiError(error));
        }
    };

    const handleDelete = async () => {
        if (!window.confirm(`Hapus ${selectedTasks.length} tugas? Komentar di dalamnya ikut terhapus.`)) return;
        const toastId = toast.loading("Menghapus tugas...");
        try {
            const { data } = await api.post("/api/tasks/delete", { taskIds: selectedTasks }, await authHeader(getToken));
            dispatch(deleteTask({ projectId: data.projectId, taskIds: data.taskIds, progress: data.progress }));
            setSelectedTasks([]);
            toast.success(data.message, { id: toastId });
        } catch (error) {
            toast.error(apiError(error), { id: toastId });
        }
    };

    const toggleSelected = (id) =>
        setSelectedTasks((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]));

    const allVisibleSelected = filteredTasks.length > 0 && filteredTasks.every((t) => selectedTasks.includes(t.id));
    const toggleAll = () =>
        setSelectedTasks(allVisibleSelected ? [] : filteredTasks.map((t) => t.id));

    if (tasks.length === 0) {
        return (
            <div className="border border-dashed border-zinc-300 dark:border-zinc-700 rounded-lg px-6 py-14">
                <p className="font-medium text-zinc-900 dark:text-zinc-100">Belum ada tugas di project ini.</p>
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-md">
                    Pecah pekerjaan jadi tugas kecil yang bisa selesai dalam beberapa hari, lalu tentukan siapa yang mengerjakan.
                    Pakai tombol <span className="font-medium text-zinc-700 dark:text-zinc-300">Tugas baru</span> di atas.
                </p>
            </div>
        );
    }

    return (
        <div>
            {/* Toolbar */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
                <div className="inline-flex p-0.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
                    {[
                        { key: "list", label: "Daftar", icon: List },
                        { key: "board", label: "Papan", icon: Columns3 },
                    ].map((v) => (
                        <button
                            key={v.key}
                            onClick={() => setView(v.key)}
                            className={`flex items-center gap-1.5 h-7 px-2.5 rounded text-sm ${view === v.key ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900" : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100"}`}
                        >
                            <v.icon className="size-3.5" /> {v.label}
                        </button>
                    ))}
                </div>

                <input
                    value={filters.q}
                    onChange={(e) => setFilter("q", e.target.value)}
                    placeholder="Cari tugas"
                    className="h-8 w-40 sm:w-52 px-2.5 rounded-md border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-sm outline-none focus:border-zinc-900 dark:focus:border-zinc-400"
                />

                {view === "list" && (
                    <select value={filters.status} onChange={(e) => setFilter("status", e.target.value)} className={selectClass}>
                        <option value="">Semua status</option>
                        {TASK_STATUS_ORDER.map((s) => <option key={s} value={s}>{TASK_STATUS[s].label}</option>)}
                    </select>
                )}
                <select value={filters.type} onChange={(e) => setFilter("type", e.target.value)} className={selectClass}>
                    <option value="">Semua tipe</option>
                    {Object.entries(TASK_TYPE).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
                <select value={filters.priority} onChange={(e) => setFilter("priority", e.target.value)} className={selectClass}>
                    <option value="">Semua prioritas</option>
                    {Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
                <select value={filters.assignee} onChange={(e) => setFilter("assignee", e.target.value)} className={selectClass}>
                    <option value="">Semua orang</option>
                    {assigneeList.map((n) => <option key={n} value={n}>{n}</option>)}
                </select>

                {hasFilters && (
                    <button onClick={() => setFilters(EMPTY_FILTERS)} className="h-8 px-2.5 flex items-center gap-1 rounded-md text-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800">
                        <X className="size-3.5" /> Reset
                    </button>
                )}

                {canManage && selectedTasks.length > 0 && (
                    <button onClick={handleDelete} className="ml-auto h-8 px-3 flex items-center gap-1.5 rounded-md text-sm font-medium bg-red-600 hover:bg-red-700 text-white">
                        <Trash2 className="size-3.5" /> Hapus {selectedTasks.length}
                    </button>
                )}
            </div>

            {view === "board" ? (
                /* ───────────── KANBAN BOARD ───────────── */
                <div className="grid md:grid-cols-3 gap-4">
                    {TASK_STATUS_ORDER.map((status) => {
                        const columnTasks = filteredTasks.filter((t) => t.status === status);
                        return (
                            <section
                                key={status}
                                onDragOver={(e) => { e.preventDefault(); setDragOver(status); }}
                                onDragLeave={() => setDragOver((s) => (s === status ? null : s))}
                                onDrop={(e) => {
                                    e.preventDefault();
                                    setDragOver(null);
                                    const id = e.dataTransfer.getData("text/plain");
                                    if (id) handleStatusChange(id, status);
                                }}
                                className={`rounded-lg border p-2 min-h-[240px] ${dragOver === status ? "border-blue-500 bg-blue-50/60 dark:bg-blue-950/30" : "border-zinc-200 dark:border-zinc-800 bg-zinc-100/70 dark:bg-zinc-900/60"}`}
                            >
                                <header className="flex items-center justify-between px-2 pt-1 pb-2.5">
                                    <h3 className="flex items-center gap-2 font-sans tracking-normal text-sm font-semibold text-zinc-800 dark:text-zinc-200">
                                        <span className={`size-2 rounded-full ${TASK_STATUS[status].dot}`} />
                                        {TASK_STATUS[status].label}
                                    </h3>
                                    <span className="num text-xs text-zinc-400">{columnTasks.length}</span>
                                </header>

                                <ul className="space-y-2">
                                    {columnTasks.map((task) => (
                                        <li
                                            key={task.id}
                                            draggable
                                            onDragStart={(e) => {
                                                e.dataTransfer.setData("text/plain", task.id);
                                                e.dataTransfer.effectAllowed = "move";
                                            }}
                                            onClick={() => navigate(taskUrl(task))}
                                            className="group bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md p-3 cursor-grab active:cursor-grabbing hover:border-zinc-400 dark:hover:border-zinc-600"
                                        >
                                            <div className="flex items-center justify-between mb-1.5">
                                                <span className={`font-mono text-[10px] uppercase ${TASK_TYPE[task.type]?.className}`}>
                                                    {TASK_TYPE[task.type]?.label}
                                                </span>
                                                <PriorityBars priority={task.priority} />
                                            </div>
                                            <p className={`text-sm leading-snug ${task.status === "DONE" ? "text-zinc-400 line-through decoration-zinc-300" : "text-zinc-900 dark:text-zinc-100"}`}>
                                                {task.title}
                                            </p>
                                            <div className="flex items-center justify-between mt-3">
                                                <DueDate task={task} />
                                                <span className="flex items-center gap-1.5">
                                                    {task.comments?.length > 0 && (
                                                        <span className="num text-[11px] text-zinc-400">{task.comments.length} komentar</span>
                                                    )}
                                                    <Avatar user={task.assignee} />
                                                </span>
                                            </div>
                                        </li>
                                    ))}
                                    {columnTasks.length === 0 && (
                                        <li className="text-xs text-zinc-400 px-2 py-6 text-center border border-dashed border-zinc-300 dark:border-zinc-700 rounded-md">
                                            Seret kartu ke sini
                                        </li>
                                    )}
                                </ul>
                            </section>
                        );
                    })}
                </div>
            ) : (
                /* ───────────── LIST ───────────── */
                <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden">
                    <div className="hidden md:grid grid-cols-[28px_1fr_90px_70px_140px_150px_80px] items-center gap-3 px-4 h-9 border-b border-zinc-200 dark:border-zinc-800 eyebrow">
                        {canManage ? (
                            <input type="checkbox" checked={allVisibleSelected} onChange={toggleAll} aria-label="Pilih semua" />
                        ) : <span />}
                        <span>Judul</span>
                        <span>Tipe</span>
                        <span>Prioritas</span>
                        <span>Status</span>
                        <span>Penanggung jawab</span>
                        <span className="text-right">Tenggat</span>
                    </div>

                    {filteredTasks.length === 0 ? (
                        <p className="px-4 py-10 text-sm text-zinc-500 dark:text-zinc-400">
                            Tidak ada tugas yang cocok dengan filter ini.{" "}
                            <button onClick={() => setFilters(EMPTY_FILTERS)} className="underline underline-offset-2 hover:text-zinc-900 dark:hover:text-zinc-100">Reset filter</button>
                        </p>
                    ) : (
                        <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
                            {filteredTasks.map((task) => (
                                <li
                                    key={task.id}
                                    onClick={() => navigate(taskUrl(task))}
                                    className={`grid grid-cols-[28px_1fr_auto] md:grid-cols-[28px_1fr_90px_70px_140px_150px_80px] items-center gap-x-3 gap-y-1.5 px-4 py-2.5 cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/40 ${selectedTasks.includes(task.id) ? "bg-blue-50/60 dark:bg-blue-950/20" : ""}`}
                                >
                                    <span onClick={(e) => e.stopPropagation()} className="flex">
                                        {canManage && (
                                            <input type="checkbox" checked={selectedTasks.includes(task.id)} onChange={() => toggleSelected(task.id)} aria-label={`Pilih ${task.title}`} />
                                        )}
                                    </span>
                                    <span className={`text-sm truncate ${task.status === "DONE" ? "text-zinc-400 line-through decoration-zinc-300" : "text-zinc-900 dark:text-zinc-100"}`}>
                                        {task.title}
                                    </span>
                                    <span className={`hidden md:block font-mono text-[11px] uppercase ${TASK_TYPE[task.type]?.className}`}>
                                        {TASK_TYPE[task.type]?.label}
                                    </span>
                                    <span className="hidden md:block"><PriorityBars priority={task.priority} /></span>
                                    <span onClick={(e) => e.stopPropagation()} className="col-start-2 md:col-start-auto row-start-2 md:row-start-auto flex items-center gap-2">
                                        <span className={`size-2 rounded-full shrink-0 ${TASK_STATUS[task.status]?.dot}`} />
                                        <select
                                            value={task.status}
                                            onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                            aria-label="Ubah status"
                                            className="bg-transparent text-sm text-zinc-700 dark:text-zinc-300 outline-none cursor-pointer hover:text-zinc-900 dark:hover:text-white"
                                        >
                                            {TASK_STATUS_ORDER.map((s) => <option key={s} value={s}>{TASK_STATUS[s].label}</option>)}
                                        </select>
                                    </span>
                                    <span className="hidden md:flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300 min-w-0">
                                        <Avatar user={task.assignee} />
                                        <span className="truncate">{task.assignee?.name || "—"}</span>
                                    </span>
                                    <span className="row-start-1 col-start-3 md:row-start-auto md:col-start-auto text-right"><DueDate task={task} /></span>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}

            {view === "board" && (
                <p className="text-xs text-zinc-400 mt-3">Seret kartu antar kolom untuk mengubah status. Klik kartu untuk membuka detail.</p>
            )}
        </div>
    );
};

export default ProjectTasks;
