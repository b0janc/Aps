import { format } from "date-fns";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { useEffect, useState, useRef } from "react"; // Tambah useRef
import { useSearchParams } from "react-router-dom";
import { CalendarIcon, MessageCircle, PenIcon, X } from "lucide-react"; // Tambah Icon X
import { PaperClipIcon } from "@heroicons/react/24/outline";
import { useAuth, useUser } from "@clerk/clerk-react";
import api from "../configs/api";

const TaskDetails = () => {
  const [fileAttachment, setFileAttachment] = useState(null);
  const [fileName, setFileName] = useState("");
  
  // 1. Ref untuk mereset input file HTML
  const fileInputRef = useRef(null);

  const [searchParams] = useSearchParams();
  const projectId = searchParams.get("projectId");
  const taskId = searchParams.get("taskId");

  const { user } = useUser();
  const { getToken } = useAuth();
  const [task, setTask] = useState(null);
  const [project, setProject] = useState(null);
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);
  const { currentWorkspace } = useSelector((state) => state.workspace);

  const handleFileChange = (e) => {
    if (e.target.files.length > 0) {
      setFileAttachment(e.target.files[0]);
      setFileName(e.target.files[0].name);
    }
  };

  // 2. Fungsi untuk membatalkan pilihan file
  const removeSelectedFile = () => {
    setFileAttachment(null);
    setFileName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Reset value di elemen HTML
    }
  };

  const fetchComments = async () => {
    if (!taskId) return;
    try {
      const token = await getToken();
      const { data } = await api.get(`/api/comments/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setComments(data.comments || []);
    } catch (error) {
      console.error("Gagal memuat komentar", error);
    }
  };

  const fetchTaskDetails = async () => {
    setLoading(true);
    if (!projectId || !taskId) return;

    const proj = currentWorkspace.projects.find((p) => p.id === projectId);
    if (!proj) return;

    const tsk = proj.tasks.find((t) => t.id === taskId);
    if (!tsk) return;

    setTask(tsk);
    setProject(proj);
    setLoading(false);
  };

  const handleAddComment = async () => {
    if (!newComment.trim() && !fileAttachment) {
      toast.error("Komentar atau lampiran tidak boleh kosong.");
      return;
    }

    try {
      toast.loading("Menambahkan komentar...");

      const formData = new FormData();
      formData.append("taskId", task.id);
      formData.append("content", newComment.trim());

      if (fileAttachment) {
        formData.append("file", fileAttachment);
      }

      const token = await getToken();
      const { data } = await api.post("/api/comments", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data",
        },
      });

      setComments((prev) => [...prev, data.comment]);
      
      // 3. Reset Form & State File dengan benar
      setNewComment("");
      removeSelectedFile(); // Panggil fungsi reset file
      
      toast.dismissAll();
      toast.success("Komentar ditambahkan.");
    } catch (error) {
      toast.dismissAll();
      toast.error(error?.response?.data?.message || "Gagal menambahkan komentar.");
      console.error(error);
    }
  };

  useEffect(() => {
    fetchTaskDetails();
  }, [taskId]);

  useEffect(() => {
    if (taskId && task) {
      fetchComments();
      const interval = setInterval(() => {
        fetchComments();
      }, 10000);
      return () => clearInterval(interval);
    }
  }, [taskId, task]);

  if (loading)
    return <div className="text-gray-500 dark:text-zinc-400 px-4 py-6">Memuat detail tugas...</div>;
  if (!task)
    return <div className="text-red-500 px-4 py-6">Tugas tidak ditemukan.</div>;

  return (
    <div className="flex flex-col-reverse lg:flex-row gap-6 sm:p-4 text-gray-900 dark:text-zinc-100 max-w-6xl mx-auto">
      
      {/* --- Left: Comments / Chatbox --- */}
      <div className="w-full lg:w-2/3"> {/* Tetap 2/3 */}
        <div className="p-5 rounded-md border border-gray-300 dark:border-zinc-800 flex flex-col lg:h-[80vh]">
          <h2 className="text-base font-semibold flex items-center gap-2 mb-4 text-gray-900 dark:text-white">
            <MessageCircle className="size-5" /> Diskusi Tugas ({comments.length})
          </h2>

          <div className="flex-1 md:overflow-y-scroll no-scrollbar p-1">
            {comments.length > 0 ? (
              <div className="flex flex-col gap-4 mb-6">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className={`max-w-[85%] border border-gray-200 dark:border-zinc-700 p-3 rounded-lg shadow-sm ${
                      comment.user.id === user?.id 
                        ? "ml-auto bg-blue-50 dark:bg-blue-900/20" 
                        : "mr-auto bg-white dark:bg-zinc-800"
                    }`}
                  >
                    {/* Header Komentar */}
                    <div className="flex items-center gap-2 mb-2 text-sm">
                      <img
                        src={comment.user.image}
                        alt="avatar"
                        className="size-6 rounded-full object-cover"
                      />
                      <span className="font-bold text-gray-800 dark:text-zinc-200">
                        {comment.user.name}
                      </span>
                      <span className="text-xs text-gray-400">
                        {format(new Date(comment.createdAt), "dd MMM, HH:mm")}
                      </span>
                    </div>

                    {/* Isi Komentar */}
                    <p className="text-sm text-gray-700 dark:text-zinc-300 whitespace-pre-wrap">
                      {comment.content}
                    </p>

                    {/* Lampiran */}
                    {comment.attachmentUrl && (
                      <div className="mt-3">
                        {comment.attachmentType && comment.attachmentType.startsWith("image") ? (
                          <a href={comment.attachmentUrl} target="_blank" rel="noreferrer">
                             <img
                              src={comment.attachmentUrl}
                              alt="Lampiran"
                              className="max-w-full h-auto max-h-48 rounded-md border border-gray-200 dark:border-zinc-600 hover:opacity-90 transition"
                            />
                          </a>
                        ) : (
                          <a
                            href={comment.attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 bg-gray-100 dark:bg-zinc-700 px-3 py-2 rounded text-sm text-blue-600 hover:text-blue-500 hover:underline"
                          >
                            <PaperClipIcon className="h-4 w-4" />
                            <span>Unduh Lampiran</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                Belum ada diskusi. Mulai percakapan sekarang!
              </div>
            )}
          </div>

          {/* Input Area */}
          <div className="mt-4 pt-4 border-t border-gray-200 dark:border-zinc-700">
            {/* Preview File Terpilih */}
            {fileName && (
              <div className="mb-2 flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 px-3 py-1 rounded-md w-fit">
                 <PaperClipIcon className="h-4 w-4 text-blue-600" />
                 <span className="text-xs text-blue-700 dark:text-blue-300 max-w-xs truncate">{fileName}</span>
                 <button onClick={removeSelectedFile} className="text-red-500 hover:text-red-700">
                    <X className="h-4 w-4" />
                 </button>
              </div>
            )}

            <div className="flex gap-2">
              {/* Tombol Upload */}
              <label
                htmlFor="attachment"
                className="flex items-center justify-center p-2 text-gray-500 hover:text-blue-600 bg-gray-100 dark:bg-zinc-800 rounded-md cursor-pointer transition"
                title="Lampirkan File"
              >
                <PaperClipIcon className="h-5 w-5" />
                <input
                  type="file"
                  id="attachment"
                  name="attachment"
                  className="hidden"
                  onChange={handleFileChange}
                  ref={fileInputRef} // Hubungkan ref di sini
                />
              </label>

              {/* Text Area */}
              <div className="flex-1 relative">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Ketik pesan..."
                  className="w-full bg-gray-50 dark:bg-zinc-800 border-none rounded-md px-3 py-2 text-sm focus:ring-1 focus:ring-blue-500 resize-none"
                  rows={1}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleAddComment();
                    }
                  }}
                  style={{ minHeight: '40px' }}
                />
              </div>

              {/* Tombol Kirim */}
              <button
                onClick={handleAddComment}
                disabled={!newComment.trim() && !fileAttachment}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white px-4 py-2 rounded-md text-sm font-medium transition"
              >
                Kirim
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* --- Right: Task + Project Info --- */}
      {/* PERBAIKAN: Ubah width jadi 1/3 agar pas 100% dengan kiri (2/3) */}
      <div className="w-full lg:w-1/3 flex flex-col gap-6"> 
        
        {/* Task Detail Card */}
        <div className="p-5 rounded-md bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-800 shadow-sm">
          <div className="mb-4">
            <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">Detail Tugas</span>
            <h1 className="text-xl font-bold text-gray-900 dark:text-zinc-100 mt-1">
              {task.title}
            </h1>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            <span className={`px-2.5 py-1 rounded text-xs font-medium border ${
                task.status === 'DONE' ? 'bg-green-50 border-green-200 text-green-700' : 
                'bg-yellow-50 border-yellow-200 text-yellow-700'
            }`}>
              {task.status}
            </span>
            <span className="px-2.5 py-1 rounded text-xs font-medium border bg-gray-50 border-gray-200 text-gray-600">
              {task.type}
            </span>
            <span className={`px-2.5 py-1 rounded text-xs font-medium border ${
                task.priority === 'HIGH' ? 'bg-red-50 border-red-200 text-red-700' : 
                'bg-blue-50 border-blue-200 text-blue-700'
            }`}>
              {task.priority}
            </span>
          </div>

          <div className="bg-gray-50 dark:bg-zinc-800/50 p-3 rounded-md border border-gray-100 dark:border-zinc-700 mb-4">
             <p className="text-sm text-gray-600 dark:text-zinc-300 whitespace-pre-line">
                {task.description || "Tidak ada deskripsi."}
             </p>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center text-sm border-b border-gray-100 dark:border-zinc-800 pb-2">
               <span className="text-gray-500">Assignee</span>
               <div className="flex items-center gap-2">
                 <img src={task.assignee?.image || "https://ui-avatars.com/api/?name=?"} className="size-5 rounded-full" alt="" />
                 <span className="font-medium">{task.assignee?.name || "Unassigned"}</span>
               </div>
            </div>
            <div className="flex justify-between items-center text-sm">
               <span className="text-gray-500">Tenggat Waktu</span>
               <div className="flex items-center gap-1 text-gray-700 dark:text-zinc-300">
                  <CalendarIcon className="size-4" />
                  {/* Gunakan Optional Chaining agar tidak crash jika null */}
                  {task.due_date ? format(new Date(task.due_date), "dd MMM yyyy") : "-"}
               </div>
            </div>
          </div>
        </div>

        {/* Project Detail Card */}
        {project && (
          <div className="p-5 rounded-md bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-800 shadow-sm">
            <span className="text-xs font-mono text-gray-400 uppercase tracking-widest">Tentang Proyek</span>
            <h2 className="text-lg font-bold text-gray-900 dark:text-zinc-100 flex items-center gap-2 mt-1">
              <PenIcon className="size-4 text-blue-500" /> 
              {project.name}
            </h2>
            
            <div className="mt-4 space-y-2">
              <div className="flex justify-between text-sm">
                 <span className="text-gray-500">Mulai</span>
                 <span>{project.start_date ? format(new Date(project.start_date), "dd MMM yyyy") : "-"}</span>
              </div>
              <div className="flex justify-between text-sm">
                 <span className="text-gray-500">Progress</span>
                 <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                       <div className="h-full bg-blue-500" style={{ width: `${project.progress}%` }}></div>
                    </div>
                    <span>{project.progress}%</span>
                 </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskDetails;