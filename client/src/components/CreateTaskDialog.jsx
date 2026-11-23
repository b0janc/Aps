import { useEffect, useMemo, useRef, useState } from "react";
import { X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useAuth, useUser } from "@clerk/clerk-react";
import toast from "react-hot-toast";
import api from "../configs/api";
import { addTask } from "../features/workspaceSlice";
import { PRIORITY, TASK_STATUS, TASK_STATUS_ORDER, TASK_TYPE, apiError, authHeader } from "../lib/taskMeta";

const fieldClass =
    "w-full h-9 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 text-sm text-zinc-900 dark:text-zinc-100 outline-none focus:border-zinc-900 dark:focus:border-zinc-400";
const labelClass = "block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5";

const emptyForm = (userId, status = "TODO") => ({
    title: "",
    description: "",
    type: "TASK",
    status,
    priority: "MEDIUM",
    assigneeId: userId || "",
    due_date: "",
});

export default function CreateTaskDialog({ showCreateTask, setShowCreateTask, projectId, defaultStatus }) {
    const { getToken } = useAuth();
    const { user } = useUser();
    const dispatch = useDispatch();
    const titleRef = useRef(null);

    const currentWorkspace = useSelector((state) => state.workspace?.currentWorkspace || null);
    const project = currentWorkspace?.projects.find((p) => p.id === projectId);

    // Anyone in the project can be assigned; the team lead is always in that list.
    const assignees = useMemo(() => {
        const map = new Map();
        (project?.members || []).forEach((m) => m.user && map.set(m.user.id, m.user));
        const lead = currentWorkspace?.members?.find((m) => m.userId === project?.team_lead)?.user;
        if (lead) map.set(lead.id, lead);
        return [...map.values()];
    }, [project, currentWorkspace]);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState(emptyForm(user?.id, defaultStatus));

    useEffect(() => {
        if (showCreateTask) {
            setFormData(emptyForm(assignees.some((a) => a.id === user?.id) ? user.id : assignees[0]?.id, defaultStatus));
            setTimeout(() => titleRef.current?.focus(), 0);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [showCreateTask]);

    useEffect(() => {
        if (!showCreateTask) return;
        const onKey = (e) => e.key === "Escape" && setShowCreateTask(false);
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, [showCreateTask, setShowCreateTask]);

    const set = (key) => (e) => setFormData((prev) => ({ ...prev, [key]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.title.trim()) return toast.error("Judul tugas wajib diisi");
        setIsSubmitting(true);
        try {
            const { data } = await api.post("/api/tasks", { ...formData, projectId }, await authHeader(getToken));
            dispatch(addTask({ task: data.task, progress: data.progress }));
            toast.success(data.message);
            setShowCreateTask(false);
        } catch (error) {
            toast.error(apiError(error));
        } finally {
            setIsSubmitting(false);
        }
    };

    if (!showCreateTask) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center p-4 bg-zinc-950/40 overflow-y-auto" onMouseDown={(e) => e.target === e.currentTarget && setShowCreateTask(false)}>
            <div role="dialog" aria-modal="true" aria-labelledby="create-task-title" className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-xl w-full max-w-lg text-zinc-900 dark:text-zinc-100">
                <div className="flex items-center justify-between px-5 h-14 border-b border-zinc-200 dark:border-zinc-800">
                    <div>
                        <h2 id="create-task-title" className="text-lg font-semibold leading-tight">Tugas baru</h2>
                        {project && <p className="text-xs text-zinc-500">{project.name}</p>}
                    </div>
                    <button onClick={() => setShowCreateTask(false)} className="p-1.5 rounded-md text-zinc-500 hover:bg-zinc-200/70 dark:hover:bg-zinc-800" aria-label="Tutup">
                        <X className="size-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    <div>
                        <label htmlFor="task-title" className={labelClass}>Judul</label>
                        <input id="task-title" ref={titleRef} value={formData.title} onChange={set("title")} placeholder="mis. Perbaiki struk yang terpotong" maxLength={200} className={fieldClass} required />
                    </div>

                    <div>
                        <label htmlFor="task-desc" className={labelClass}>Deskripsi <span className="text-zinc-400 font-normal">(opsional)</span></label>
                        <textarea id="task-desc" value={formData.description} onChange={set("description")} placeholder="Apa yang harus selesai, dan bagaimana tahu sudah selesai?" className={`${fieldClass} h-24 py-2 resize-none`} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelClass}>Tipe</label>
                            <select value={formData.type} onChange={set("type")} className={fieldClass}>
                                {Object.entries(TASK_TYPE).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Prioritas</label>
                            <select value={formData.priority} onChange={set("priority")} className={fieldClass}>
                                {Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Penanggung jawab</label>
                            <select value={formData.assigneeId} onChange={set("assigneeId")} className={fieldClass}>
                                {assignees.length === 0 && <option value="">Saya sendiri</option>}
                                {assignees.map((a) => (
                                    <option key={a.id} value={a.id}>{a.id === user?.id ? `${a.name} (saya)` : a.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Status</label>
                            <select value={formData.status} onChange={set("status")} className={fieldClass}>
                                {TASK_STATUS_ORDER.map((s) => <option key={s} value={s}>{TASK_STATUS[s].label}</option>)}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label htmlFor="task-due" className={labelClass}>Tenggat <span className="text-zinc-400 font-normal">(opsional)</span></label>
                        <input id="task-due" type="date" value={formData.due_date} onChange={set("due_date")} className={fieldClass} />
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setShowCreateTask(false)} className="h-9 px-4 rounded-full text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800">
                            Batal
                        </button>
                        <button type="submit" disabled={isSubmitting} className="h-9 px-5 rounded-full text-sm font-medium bg-blue-500 hover:bg-blue-600 text-white disabled:opacity-60">
                            {isSubmitting ? "Menyimpan..." : "Buat tugas"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
