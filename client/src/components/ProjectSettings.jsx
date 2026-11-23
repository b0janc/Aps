import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useAuth } from "@clerk/clerk-react";
import toast from "react-hot-toast";
import { Plus, X } from "lucide-react";
import AddProjectMember from "./AddProjectMember";
import api from "../configs/api";
import { removeProject, removeProjectMember, updateProject } from "../features/workspaceSlice";
import useProjectRole from "../lib/useProjectRole";
import { PRIORITY, PROJECT_STATUS, apiError, authHeader, toInputDate } from "../lib/taskMeta";

const fieldClass =
    "w-full h-9 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-3 text-sm text-zinc-900 dark:text-zinc-100 outline-none focus:border-zinc-900 dark:focus:border-zinc-400 disabled:opacity-60";
const labelClass = "block text-xs font-medium text-zinc-600 dark:text-zinc-400 mb-1.5";
const cardClass = "bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg";

const toForm = (project) => ({
    name: project?.name || "",
    description: project?.description || "",
    status: project?.status || "PLANNING",
    priority: project?.priority || "MEDIUM",
    start_date: toInputDate(project?.start_date),
    end_date: toInputDate(project?.end_date),
});

export default function ProjectSettings({ project }) {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { getToken } = useAuth();
    const { canManage, userId } = useProjectRole(project);
    const workspaceMembers = useSelector((state) => state.workspace?.currentWorkspace?.members || []);

    const [formData, setFormData] = useState(toForm(project));
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [confirmName, setConfirmName] = useState("");

    useEffect(() => setFormData(toForm(project)), [project?.id]); // eslint-disable-line react-hooks/exhaustive-deps

    const dirty = JSON.stringify(formData) !== JSON.stringify(toForm(project));
    const set = (key) => (e) => setFormData((prev) => ({ ...prev, [key]: e.target.value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (formData.start_date && formData.end_date && formData.end_date < formData.start_date) {
            return toast.error("Tanggal selesai tidak boleh sebelum tanggal mulai");
        }
        setIsSubmitting(true);
        try {
            const { data } = await api.put("/api/projects", { id: project.id, ...formData }, await authHeader(getToken));
            dispatch(updateProject(data.project));
            toast.success(data.message);
        } catch (error) {
            toast.error(apiError(error));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleRemoveMember = async (member) => {
        if (!window.confirm(`Keluarkan ${member.user?.name || member.user?.email} dari project ini?`)) return;
        try {
            await api.delete(`/api/projects/${project.id}/members/${member.userId}`, await authHeader(getToken));
            dispatch(removeProjectMember({ projectId: project.id, userId: member.userId }));
            toast.success("Anggota dikeluarkan");
        } catch (error) {
            toast.error(apiError(error));
        }
    };

    const handleDeleteProject = async () => {
        try {
            await api.delete(`/api/projects/${project.id}`, await authHeader(getToken));
            navigate("/dashboard/projects");
            dispatch(removeProject(project.id));
            toast.success(`Project "${project.name}" dihapus`);
        } catch (error) {
            toast.error(apiError(error));
        }
    };

    const leadUser = workspaceMembers.find((m) => m.userId === project.team_lead)?.user
        || project.members.find((m) => m.userId === project.team_lead)?.user;
    const doneCount = project.tasks?.filter((t) => t.status === "DONE").length || 0;

    return (
        <div className="grid lg:grid-cols-[1fr_360px] gap-6 items-start">
            {/* Details */}
            <form onSubmit={handleSubmit} className={cardClass}>
                <header className="px-5 h-12 flex items-center border-b border-zinc-200 dark:border-zinc-800">
                    <h2 className="text-[15px] font-semibold">Detail project</h2>
                    {!canManage && <span className="ml-auto text-xs text-zinc-500">Hanya admin atau team lead yang bisa mengubah</span>}
                </header>
                <fieldset disabled={!canManage} className="p-5 space-y-4">
                    <div>
                        <label className={labelClass}>Nama</label>
                        <input value={formData.name} onChange={set("name")} className={fieldClass} required maxLength={120} />
                    </div>
                    <div>
                        <label className={labelClass}>Deskripsi</label>
                        <textarea value={formData.description} onChange={set("description")} className={`${fieldClass} h-24 py-2 resize-none`} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelClass}>Status</label>
                            <select value={formData.status} onChange={set("status")} className={fieldClass}>
                                {Object.entries(PROJECT_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Prioritas</label>
                            <select value={formData.priority} onChange={set("priority")} className={fieldClass}>
                                {Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className={labelClass}>Mulai</label>
                            <input type="date" value={formData.start_date} onChange={set("start_date")} className={fieldClass} />
                        </div>
                        <div>
                            <label className={labelClass}>Selesai</label>
                            <input type="date" value={formData.end_date} min={formData.start_date || undefined} onChange={set("end_date")} className={fieldClass} />
                        </div>
                    </div>

                    <div>
                        <p className={labelClass}>Progres</p>
                        <div className="flex items-center gap-3">
                            <div className="flex-1 h-1.5 bg-zinc-200 dark:bg-zinc-800"><div className="h-full bg-blue-500" style={{ width: `${project.progress || 0}%` }} /></div>
                            <span className="num text-sm">{project.progress || 0}%</span>
                        </div>
                        <p className="text-xs text-zinc-500 mt-1.5">
                            Dihitung otomatis: <span className="num">{doneCount}</span> dari <span className="num">{project.tasks?.length || 0}</span> tugas selesai.
                        </p>
                    </div>

                    {canManage && (
                        <div className="flex items-center justify-end gap-2 pt-1">
                            {dirty && <button type="button" onClick={() => setFormData(toForm(project))} className="h-9 px-4 rounded-full text-sm hover:bg-zinc-100 dark:hover:bg-zinc-800">Batalkan perubahan</button>}
                            <button type="submit" disabled={isSubmitting || !dirty} className="h-9 px-5 rounded-full text-sm font-medium bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 hover:bg-blue-500 hover:text-white disabled:opacity-40 disabled:hover:bg-zinc-900">
                                {isSubmitting ? "Menyimpan..." : "Simpan"}
                            </button>
                        </div>
                    )}
                </fieldset>
            </form>

            <div className="space-y-6">
                {/* Members */}
                <section className={cardClass}>
                    <header className="px-5 h-12 flex items-center justify-between border-b border-zinc-200 dark:border-zinc-800">
                        <h2 className="text-[15px] font-semibold">
                            Anggota <span className="num text-xs font-normal text-zinc-400 ml-1">{project.members.length}</span>
                        </h2>
                        {canManage && (
                            <button type="button" onClick={() => setIsDialogOpen(true)} className="flex items-center gap-1 h-7 px-2.5 rounded-md text-sm text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800">
                                <Plus className="size-3.5" /> Tambah
                            </button>
                        )}
                    </header>
                    <AddProjectMember isDialogOpen={isDialogOpen} setIsDialogOpen={setIsDialogOpen} />

                    {leadUser && (
                        <p className="px-5 pt-3 text-xs text-zinc-500">Team lead: <span className="text-zinc-900 dark:text-zinc-100 font-medium">{leadUser.name}</span></p>
                    )}
                    <ul className="px-2 py-2 max-h-72 overflow-y-auto">
                        {project.members.length === 0 && <li className="px-3 py-4 text-sm text-zinc-500">Belum ada anggota.</li>}
                        {project.members.map((member) => (
                            <li key={member.userId || member.id} className="group flex items-center gap-3 px-3 py-2 rounded-md hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
                                {member.user?.image
                                    ? <img src={member.user.image} alt="" className="size-7 rounded-full" />
                                    : <span className="size-7 rounded-full bg-zinc-200 dark:bg-zinc-700" />}
                                <div className="min-w-0 flex-1">
                                    <p className="text-sm truncate">{member.user?.name || "—"}{member.userId === userId && <span className="text-zinc-400"> (kamu)</span>}</p>
                                    <p className="text-xs text-zinc-500 truncate">{member.user?.email}</p>
                                </div>
                                {project.team_lead === member.userId ? (
                                    <span className="font-mono text-[10px] uppercase text-blue-600 dark:text-blue-400">lead</span>
                                ) : canManage && (
                                    <button onClick={() => handleRemoveMember(member)} className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded text-zinc-400 hover:text-red-600" aria-label={`Keluarkan ${member.user?.name}`}>
                                        <X className="size-4" />
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Danger zone */}
                {canManage && (
                    <section className="border border-red-200 dark:border-red-900/60 rounded-lg p-5">
                        <h2 className="text-[15px] font-semibold text-red-700 dark:text-red-400">Hapus project</h2>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                            <span className="num">{project.tasks?.length || 0}</span> tugas beserta semua komentarnya akan terhapus permanen. Tidak bisa dibatalkan.
                        </p>
                        <label className="block text-xs text-zinc-500 mt-4 mb-1.5">Ketik <span className="font-mono text-zinc-900 dark:text-zinc-100">{project.name}</span> untuk konfirmasi</label>
                        <input value={confirmName} onChange={(e) => setConfirmName(e.target.value)} className={fieldClass} />
                        <button onClick={handleDeleteProject} disabled={confirmName !== project.name} className="mt-3 w-full h-9 rounded-md text-sm font-medium bg-red-600 hover:bg-red-700 text-white disabled:opacity-30 disabled:cursor-not-allowed">
                            Hapus project ini
                        </button>
                    </section>
                )}
            </div>
        </div>
    );
}
