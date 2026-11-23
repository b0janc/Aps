import { useState } from "react";
import { X } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "@clerk/clerk-react";
import toast from "react-hot-toast";
import { addProjectMember } from "../features/workspaceSlice";
import api from "../configs/api";
import { apiError, authHeader } from "../lib/taskMeta";

const AddProjectMember = ({ isDialogOpen, setIsDialogOpen }) => {
    const [searchParams] = useSearchParams();
    const id = searchParams.get("id");
    const { getToken } = useAuth();
    const dispatch = useDispatch();

    const currentWorkspace = useSelector((state) => state.workspace?.currentWorkspace || null);
    const project = currentWorkspace?.projects.find((p) => p.id === id);
    const inProject = new Set((project?.members || []).map((m) => m.userId));
    const candidates = (currentWorkspace?.members || []).filter((m) => m.user && !inProject.has(m.userId));

    const [email, setEmail] = useState("");
    const [isAdding, setIsAdding] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) return;
        setIsAdding(true);
        try {
            const { data } = await api.post(`/api/projects/${project.id}/addMember`, { email }, await authHeader(getToken));
            dispatch(addProjectMember({ projectId: project.id, member: data.member }));
            toast.success(data.message);
            setEmail("");
            setIsDialogOpen(false);
        } catch (error) {
            toast.error(apiError(error));
        } finally {
            setIsAdding(false);
        }
    };

    if (!isDialogOpen || !project) return null;

    return (
        <div className="fixed inset-0 bg-zinc-950/40 flex items-center justify-center z-50 p-4" onMouseDown={(e) => e.target === e.currentTarget && setIsDialogOpen(false)}>
            <div role="dialog" aria-modal="true" className="bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg shadow-xl w-full max-w-md text-zinc-900 dark:text-zinc-100">
                <div className="flex items-center justify-between px-5 h-14 border-b border-zinc-200 dark:border-zinc-800">
                    <div>
                        <h2 className="text-lg font-semibold leading-tight">Tambah anggota</h2>
                        <p className="text-xs text-zinc-500">{project.name}</p>
                    </div>
                    <button onClick={() => setIsDialogOpen(false)} className="p-1.5 rounded-md text-zinc-500 hover:bg-zinc-200/70 dark:hover:bg-zinc-800" aria-label="Tutup">
                        <X className="size-4" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-5 space-y-4">
                    {candidates.length === 0 ? (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400">
                            Semua anggota workspace sudah ada di project ini. Undang orang baru lewat halaman <span className="font-medium">Tim</span> dulu.
                        </p>
                    ) : (
                        <ul className="max-h-72 overflow-y-auto -mx-2">
                            {candidates.map((m) => (
                                <li key={m.userId}>
                                    <label className={`flex items-center gap-3 px-2 py-2 rounded-md cursor-pointer ${email === m.user.email ? "bg-zinc-200/70 dark:bg-zinc-800" : "hover:bg-zinc-100 dark:hover:bg-zinc-900"}`}>
                                        <input type="radio" name="member" value={m.user.email} checked={email === m.user.email} onChange={() => setEmail(m.user.email)} className="sr-only" />
                                        {m.user.image ? <img src={m.user.image} alt="" className="size-7 rounded-full" /> : <span className="size-7 rounded-full bg-zinc-200 dark:bg-zinc-700" />}
                                        <span className="min-w-0">
                                            <span className="block text-sm truncate">{m.user.name}</span>
                                            <span className="block text-xs text-zinc-500 truncate">{m.user.email}</span>
                                        </span>
                                    </label>
                                </li>
                            ))}
                        </ul>
                    )}

                    <div className="flex justify-end gap-2 pt-1">
                        <button type="button" onClick={() => setIsDialogOpen(false)} className="h-9 px-4 rounded-full text-sm hover:bg-zinc-200/70 dark:hover:bg-zinc-800">Batal</button>
                        <button type="submit" disabled={isAdding || !email} className="h-9 px-5 rounded-full text-sm font-medium bg-blue-500 hover:bg-blue-600 text-white disabled:opacity-40">
                            {isAdding ? "Menambahkan..." : "Tambahkan"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddProjectMember;
