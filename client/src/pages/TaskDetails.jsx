import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useAuth, useUser } from "@clerk/clerk-react";
import toast from "react-hot-toast";
import { ArrowLeft, Paperclip, Pencil, Send, Trash2, X } from "lucide-react";
import api from "../configs/api";
import { deleteTask, updateTask } from "../features/workspaceSlice";
import useProjectRole from "../lib/useProjectRole";
import {
  PRIORITY, PROJECT_STATUS, TASK_STATUS, TASK_STATUS_ORDER, TASK_TYPE,
  apiError, authHeader, fmtDate, isOverdue, projectUrl, toInputDate,
} from "../lib/taskMeta";

const MAX_FILE = 5 * 1024 * 1024;

const fieldClass =
  "w-full h-9 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-2.5 text-sm text-zinc-900 dark:text-zinc-100 outline-none focus:border-zinc-900 dark:focus:border-zinc-400 disabled:opacity-60 disabled:cursor-not-allowed";

const Avatar = ({ user, size = "size-7" }) =>
  user?.image ? (
    <img src={user.image} alt="" className={`${size} rounded-full object-cover shrink-0`} />
  ) : (
    <span className={`${size} rounded-full bg-zinc-200 dark:bg-zinc-700 text-xs font-semibold flex items-center justify-center shrink-0`}>
      {user?.name?.[0]?.toUpperCase() || "?"}
    </span>
  );

const TaskDetails = () => {
  const [searchParams] = useSearchParams();
  const projectId = searchParams.get("projectId");
  const taskId = searchParams.get("taskId");
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user } = useUser();
  const { getToken } = useAuth();

  const { currentWorkspace } = useSelector((state) => state.workspace);
  const project = currentWorkspace?.projects?.find((p) => p.id === projectId) || null;
  const task = project?.tasks?.find((t) => t.id === taskId) || null;
  const { canManage, isMember, userId } = useProjectRole(project);
  const isAssignee = task?.assigneeId === userId;
  const canEdit = canManage || isAssignee;

  const [comments, setComments] = useState([]);
  const [commentsState, setCommentsState] = useState("loading"); // loading | ready | error
  const [newComment, setNewComment] = useState("");
  const [file, setFile] = useState(null);
  const [sending, setSending] = useState(false);
  const [editingText, setEditingText] = useState(false);
  const [draft, setDraft] = useState({ title: "", description: "" });
  const listRef = useRef(null);
  const fileRef = useRef(null);

  const assignees = useMemo(() => {
    const map = new Map();
    (project?.members || []).forEach((m) => m.user && map.set(m.user.id, m.user));
    const lead = currentWorkspace?.members?.find((m) => m.userId === project?.team_lead)?.user;
    if (lead) map.set(lead.id, lead);
    if (task?.assignee) map.set(task.assignee.id, task.assignee);
    return [...map.values()];
  }, [project, currentWorkspace, task]);

  const fetchComments = useCallback(async (silent = false) => {
    if (!taskId) return;
    try {
      const { data } = await api.get(`/api/comments/${taskId}`, await authHeader(getToken));
      setComments(data.comments || []);
      setCommentsState("ready");
    } catch {
      if (!silent) setCommentsState("error");
    }
  }, [taskId, getToken]);

  // Poll every 15s while the tab is visible so the thread stays fresh without a socket.
  useEffect(() => {
    if (!task) return;
    fetchComments();
    const interval = setInterval(() => {
      if (document.visibilityState === "visible") fetchComments(true);
    }, 15000);
    return () => clearInterval(interval);
  }, [task?.id, fetchComments]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight });
  }, [comments.length]);

  const saveField = async (patch) => {
    const original = task;
    dispatch(updateTask({ ...task, ...patch }));
    try {
      const { data } = await api.put(`/api/tasks/${task.id}`, patch, await authHeader(getToken));
      dispatch(updateTask({ task: data.task, progress: data.progress }));
      return true;
    } catch (error) {
      dispatch(updateTask(original));
      toast.error(apiError(error));
      return false;
    }
  };

  const saveText = async () => {
    if (!draft.title.trim()) return toast.error("Judul tidak boleh kosong");
    const ok = await saveField({ title: draft.title.trim(), description: draft.description });
    if (ok) setEditingText(false);
  };

  const handleDeleteTask = async () => {
    if (!window.confirm(`Hapus tugas "${task.title}"? Semua komentarnya ikut terhapus.`)) return;
    try {
      const { data } = await api.post("/api/tasks/delete", { taskIds: [task.id] }, await authHeader(getToken));
      navigate(projectUrl(project.id));
      dispatch(deleteTask({ projectId: data.projectId, taskIds: data.taskIds, progress: data.progress }));
      toast.success("Tugas dihapus");
    } catch (error) {
      toast.error(apiError(error));
    }
  };

  const handleFileChange = (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return setFile(null);
    if (picked.size > MAX_FILE) {
      toast.error("Lampiran maksimal 5 MB");
      e.target.value = "";
      return;
    }
    setFile(picked);
  };

  const handleAddComment = async (e) => {
    e?.preventDefault();
    if (!newComment.trim() && !file) return;
    setSending(true);
    try {
      const formData = new FormData();
      formData.append("taskId", task.id);
      formData.append("content", newComment.trim());
      if (file) formData.append("file", file);

      const { data } = await api.post("/api/comments", formData, {
        headers: { Authorization: `Bearer ${await getToken()}` },
      });
      setComments((prev) => [...prev, data.comment]);
      setNewComment("");
      setFile(null);
      if (fileRef.current) fileRef.current.value = "";
    } catch (error) {
      toast.error(apiError(error));
    } finally {
      setSending(false);
    }
  };

  const handleDeleteComment = async (comment) => {
    if (!window.confirm("Hapus komentar ini?")) return;
    const before = comments;
    setComments((prev) => prev.filter((c) => c.id !== comment.id));
    try {
      await api.delete(`/api/comments/${comment.id}`, await authHeader(getToken));
    } catch (error) {
      setComments(before);
      toast.error(apiError(error));
    }
  };

  // ───────── states ─────────
  if (!currentWorkspace) {
    return <div className="max-w-6xl mx-auto space-y-3"><div className="h-8 w-64 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded" /><div className="h-64 bg-zinc-200/60 dark:bg-zinc-800/60 animate-pulse rounded-lg" /></div>;
  }

  if (!project || !task) {
    return (
      <div className="max-w-xl mx-auto py-24">
        <p className="eyebrow mb-3">404</p>
        <h1 className="text-3xl font-semibold mb-2">Tugas tidak ditemukan.</h1>
        <p className="text-zinc-500 dark:text-zinc-400 mb-6">
          Mungkin sudah dihapus, atau ada di workspace lain. Cek workspace yang aktif di kiri atas.
        </p>
        <Link to={project ? projectUrl(project.id) : "/dashboard/projects"} className="inline-flex items-center gap-2 h-9 px-4 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-sm font-medium">
          <ArrowLeft className="size-4" /> {project ? `Kembali ke ${project.name}` : "Ke daftar project"}
        </Link>
      </div>
    );
  }

  const late = isOverdue(task);

  return (
    <div className="max-w-6xl mx-auto text-zinc-900 dark:text-zinc-100">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-sm text-zinc-500 mb-5">
        <Link to="/dashboard/projects" className="hover:text-zinc-900 dark:hover:text-zinc-100">Project</Link>
        <span>/</span>
        <Link to={projectUrl(project.id)} className="hover:text-zinc-900 dark:hover:text-zinc-100 truncate max-w-[200px]">{project.name}</Link>
      </nav>

      <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
        {/* ───────── LEFT: content + discussion ───────── */}
        <div className="min-w-0 space-y-8">
          <section>
            {editingText ? (
              <div className="space-y-3">
                <input
                  value={draft.title}
                  onChange={(e) => setDraft((d) => ({ ...d, title: e.target.value }))}
                  className="w-full text-2xl sm:text-3xl font-display font-semibold tracking-tight bg-transparent border-b-2 border-zinc-900 dark:border-zinc-100 outline-none pb-1"
                  autoFocus
                  maxLength={200}
                />
                <textarea
                  value={draft.description}
                  onChange={(e) => setDraft((d) => ({ ...d, description: e.target.value }))}
                  placeholder="Tambahkan deskripsi"
                  className="w-full min-h-32 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 p-3 text-sm outline-none focus:border-zinc-900 dark:focus:border-zinc-400"
                />
                <div className="flex gap-2">
                  <button onClick={saveText} className="h-8 px-4 rounded-full bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 text-sm font-medium">Simpan</button>
                  <button onClick={() => setEditingText(false)} className="h-8 px-4 rounded-full text-sm hover:bg-zinc-200/70 dark:hover:bg-zinc-800">Batal</button>
                </div>
              </div>
            ) : (
              <div className="group">
                <div className="flex items-start gap-3">
                  <h1 className={`flex-1 text-2xl sm:text-3xl font-semibold leading-tight ${task.status === "DONE" ? "text-zinc-400 line-through decoration-2" : ""}`}>
                    {task.title}
                  </h1>
                  {canEdit && (
                    <button
                      onClick={() => { setDraft({ title: task.title, description: task.description || "" }); setEditingText(true); }}
                      className="mt-1 p-1.5 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-200/70 dark:hover:bg-zinc-800"
                      aria-label="Edit judul dan deskripsi"
                    >
                      <Pencil className="size-4" />
                    </button>
                  )}
                </div>
                {task.description ? (
                  <p className="mt-4 text-[15px] leading-relaxed text-zinc-700 dark:text-zinc-300 whitespace-pre-wrap">{task.description}</p>
                ) : (
                  <p className="mt-4 text-sm text-zinc-400">Belum ada deskripsi.</p>
                )}
              </div>
            )}
          </section>

          {/* Discussion */}
          <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg flex flex-col">
            <header className="px-5 h-12 flex items-center border-b border-zinc-200 dark:border-zinc-800">
              <h2 className="text-[15px] font-semibold">
                Diskusi <span className="num text-xs font-normal text-zinc-400 ml-1">{comments.length}</span>
              </h2>
            </header>

            <div ref={listRef} className="max-h-[52vh] overflow-y-auto px-5 py-4">
              {commentsState === "loading" && (
                <div className="space-y-4">
                  {[0, 1].map((i) => (
                    <div key={i} className="flex gap-3">
                      <div className="size-7 rounded-full bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
                      <div className="flex-1 space-y-2"><div className="h-3 w-32 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /><div className="h-3 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" /></div>
                    </div>
                  ))}
                </div>
              )}
              {commentsState === "error" && (
                <p className="text-sm text-red-600 dark:text-red-400">
                  Komentar gagal dimuat. <button onClick={() => fetchComments()} className="underline underline-offset-2">Coba lagi</button>
                </p>
              )}
              {commentsState === "ready" && comments.length === 0 && (
                <p className="text-sm text-zinc-500 dark:text-zinc-400 py-4">
                  Belum ada diskusi. Tulis pertanyaan, update progres, atau lampirkan screenshot di bawah.
                </p>
              )}
              {commentsState === "ready" && comments.length > 0 && (
                <ol className="space-y-5">
                  {comments.map((comment) => {
                    const mine = comment.userId === user?.id || comment.user?.id === user?.id;
                    const isImage = comment.attachmentType === "image" || comment.attachmentType?.includes?.("image");
                    return (
                      <li key={comment.id} className="group flex gap-3">
                        <Avatar user={comment.user} />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-baseline gap-2">
                            <span className="text-sm font-semibold">{comment.user?.name}{mine && <span className="font-normal text-zinc-400"> (kamu)</span>}</span>
                            <time className="num text-[11px] text-zinc-400">{fmtDate(comment.createdAt, "d MMM, HH:mm")}</time>
                            {(mine || canManage) && (
                              <button onClick={() => handleDeleteComment(comment)} className="ml-auto opacity-0 group-hover:opacity-100 focus:opacity-100 p-1 rounded text-zinc-400 hover:text-red-600" aria-label="Hapus komentar">
                                <Trash2 className="size-3.5" />
                              </button>
                            )}
                          </div>
                          {comment.content && <p className="text-sm text-zinc-800 dark:text-zinc-200 mt-0.5 whitespace-pre-wrap break-words">{comment.content}</p>}
                          {comment.attachmentUrl && (
                            isImage ? (
                              <a href={comment.attachmentUrl} target="_blank" rel="noopener noreferrer" className="block mt-2">
                                <img src={comment.attachmentUrl} alt="Lampiran" className="max-h-56 rounded-md border border-zinc-200 dark:border-zinc-700" />
                              </a>
                            ) : (
                              <a href={comment.attachmentUrl} target="_blank" rel="noopener noreferrer" className="mt-2 inline-flex items-center gap-1.5 text-sm text-blue-600 dark:text-blue-400 hover:underline">
                                <Paperclip className="size-3.5" /> Buka lampiran
                              </a>
                            )
                          )}
                        </div>
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>

            {/* Composer */}
            <form onSubmit={handleAddComment} className="border-t border-zinc-200 dark:border-zinc-800 p-3">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleAddComment(e); }}
                placeholder="Tulis komentar…  (Ctrl+Enter untuk kirim)"
                rows={2}
                className="w-full resize-none bg-transparent text-sm outline-none px-2 py-1.5 placeholder:text-zinc-400"
              />
              <div className="flex items-center gap-2">
                <label className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer">
                  <Paperclip className="size-4" />
                  <span className="hidden sm:inline">Lampirkan</span>
                  <input ref={fileRef} type="file" className="hidden" onChange={handleFileChange} />
                </label>
                {file && (
                  <span className="inline-flex items-center gap-1 text-xs bg-zinc-100 dark:bg-zinc-800 rounded px-2 py-1 max-w-[200px]">
                    <span className="truncate">{file.name}</span>
                    <button type="button" onClick={() => { setFile(null); if (fileRef.current) fileRef.current.value = ""; }} aria-label="Batalkan lampiran"><X className="size-3" /></button>
                  </span>
                )}
                <button type="submit" disabled={sending || (!newComment.trim() && !file)} className="ml-auto inline-flex items-center gap-1.5 h-8 px-4 rounded-full bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium disabled:opacity-40 disabled:cursor-not-allowed">
                  <Send className="size-3.5" /> {sending ? "Mengirim..." : "Kirim"}
                </button>
              </div>
            </form>
          </section>
        </div>

        {/* ───────── RIGHT: properties ───────── */}
        <aside className="lg:sticky lg:top-6 space-y-4">
          <dl className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg divide-y divide-zinc-200 dark:divide-zinc-800">
            <div className="px-4 py-3">
              <dt className="eyebrow mb-1.5">Status</dt>
              <dd>
                <select value={task.status} disabled={!isMember && !canManage} onChange={(e) => saveField({ status: e.target.value })} className={fieldClass}>
                  {TASK_STATUS_ORDER.map((s) => <option key={s} value={s}>{TASK_STATUS[s].label}</option>)}
                </select>
              </dd>
            </div>
            <div className="px-4 py-3">
              <dt className="eyebrow mb-1.5">Penanggung jawab</dt>
              <dd>
                {canManage ? (
                  <select value={task.assigneeId} onChange={(e) => saveField({ assigneeId: e.target.value })} className={fieldClass}>
                    {assignees.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
                  </select>
                ) : (
                  <span className="flex items-center gap-2 text-sm"><Avatar user={task.assignee} size="size-6" />{task.assignee?.name || "—"}</span>
                )}
              </dd>
            </div>
            <div className="px-4 py-3 grid grid-cols-2 gap-3">
              <div>
                <dt className="eyebrow mb-1.5">Prioritas</dt>
                <dd>
                  <select value={task.priority} disabled={!canEdit} onChange={(e) => saveField({ priority: e.target.value })} className={fieldClass}>
                    {Object.entries(PRIORITY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </dd>
              </div>
              <div>
                <dt className="eyebrow mb-1.5">Tipe</dt>
                <dd>
                  <select value={task.type} disabled={!canEdit} onChange={(e) => saveField({ type: e.target.value })} className={fieldClass}>
                    {Object.entries(TASK_TYPE).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                  </select>
                </dd>
              </div>
            </div>
            <div className="px-4 py-3">
              <dt className="eyebrow mb-1.5 flex items-center gap-2">
                Tenggat {late && <span className="normal-case tracking-normal font-sans text-red-600 dark:text-red-400 font-semibold">lewat</span>}
              </dt>
              <dd className="flex gap-2">
                <input type="date" value={toInputDate(task.due_date)} disabled={!canEdit} onChange={(e) => saveField({ due_date: e.target.value || null })} className={`${fieldClass} ${late ? "border-red-400 text-red-700 dark:text-red-400" : ""}`} />
                {canEdit && task.due_date && (
                  <button onClick={() => saveField({ due_date: null })} className="px-2 rounded-md text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800" aria-label="Hapus tenggat"><X className="size-4" /></button>
                )}
              </dd>
            </div>
            <div className="px-4 py-3 text-xs text-zinc-500 space-y-0.5">
              <p>Dibuat <span className="num">{fmtDate(task.createdAt, "d MMM yyyy, HH:mm")}</span></p>
              <p>Diubah <span className="num">{fmtDate(task.updatedAt, "d MMM yyyy, HH:mm")}</span></p>
            </div>
          </dl>

          <Link to={projectUrl(project.id)} className="block bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg px-4 py-3 hover:border-zinc-400 dark:hover:border-zinc-600">
            <p className="eyebrow mb-1">Project</p>
            <p className="text-sm font-semibold truncate">{project.name}</p>
            <div className="flex items-center gap-3 mt-2">
              <span className="flex items-center gap-1.5 text-xs text-zinc-500">
                <span className={`size-1.5 rounded-full ${PROJECT_STATUS[project.status]?.dot}`} />
                {PROJECT_STATUS[project.status]?.label}
              </span>
              <div className="flex-1 h-1 bg-zinc-200 dark:bg-zinc-800"><div className="h-1 bg-blue-500" style={{ width: `${project.progress || 0}%` }} /></div>
              <span className="num text-[11px] text-zinc-500">{project.progress || 0}%</span>
            </div>
          </Link>

          {canManage && (
            <button onClick={handleDeleteTask} className="w-full flex items-center justify-center gap-2 h-9 rounded-md text-sm text-red-600 dark:text-red-400 border border-transparent hover:border-red-200 dark:hover:border-red-900 hover:bg-red-50 dark:hover:bg-red-950/30">
              <Trash2 className="size-4" /> Hapus tugas
            </button>
          )}
        </aside>
      </div>
    </div>
  );
};

export default TaskDetails;
