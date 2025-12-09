import { format } from "date-fns";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CalendarIcon, MessageCircle, PenIcon } from "lucide-react";
import { PaperClipIcon } from "@heroicons/react/24/outline";
import { useAuth, useUser } from "@clerk/clerk-react";
import api from "../configs/api";
import CommentItem from "../components/CommentItem";

const TaskDetails = () => {
  const [fileAttachment, setFileAttachment] = useState(null);
  const [fileName, setFileName] = useState("");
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
      // 1. Simpan objek file ke state
      setFileAttachment(e.target.files[0]);
      // 2. Simpan nama file untuk preview
      setFileName(e.target.files[0].name);
    } else {
      setFileAttachment(null);
      setFileName("");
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
      toast.error(error?.response?.data?.message || error.message);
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
    
    // Komentar harus ada Teks ATAU File
    if (!newComment.trim() && !fileAttachment) {
      toast.error("Komentar atau lampiran tidak boleh kosong.");
      return;
    }

    try {
      toast.loading("Menambahkan komentar...");

      // 1. Buat Objek FormData
      const formData = new FormData();
      formData.append("taskId", task.id);
      formData.append("content", newComment.trim());

      // 2. Tambahkan File jika ada
      if (fileAttachment) {
        // 'file' harus sesuai dengan nama field yang digunakan Multer di backend
        formData.append("file", fileAttachment);
      }

      const token = await getToken();
      const { data } = await api.post(
        "/api/comments",
        // Kirim objek FormData, BUKAN JSON
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            // WAJIB: Atur Content-Type ke multipart/form-data
            "Content-Type": "multipart/form-data",
          },
        }
      );

      setComments((prev) => [...prev, data.comment]);
      setNewComment("");
      setFileAttachment(null); // Reset state file
      setFileName(""); // Reset nama file
      toast.dismissAll();
      toast.success("Komentar ditambahkan.");
    } catch (error) {
      toast.dismissAll();
      toast.error(
        error?.response?.data?.message || "Gagal menambahkan komentar."
      );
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
    return (
      <div className="text-gray-500 dark:text-zinc-400 px-4 py-6">
        Memuat detail tugas...
      </div>
    );
  if (!task)
    return <div className="text-red-500 px-4 py-6">Tugas tidak ditemukan.</div>;

  return (
    <div className="flex flex-col-reverse lg:flex-row gap-6 sm:p-4 text-gray-900 dark:text-zinc-100 max-w-6xl mx-auto">
      {/* Left: Comments / Chatbox */}
      <div className="w-full lg:w-2/3">
        <div className="p-5 rounded-md  border border-gray-300 dark:border-zinc-800  flex flex-col lg:h-[80vh]">
          <h2 className="text-base font-semibold flex items-center gap-2 mb-4 text-gray-900 dark:text-white">
            <MessageCircle className="size-5" /> Diskusi Tugas (
            {comments.length})
          </h2>

          <div className="flex-1 md:overflow-y-scroll no-scrollbar">
            {comments.length > 0 ? (
              <div className="flex flex-col gap-4 mb-6 mr-2">
                {comments.map((comment) => (
                  <div
                    key={comment.id}
                    className={`sm:max-w-4/5 dark:bg-gradient-to-br dark:from-zinc-800 dark:to-zinc-900 border border-gray-300 dark:border-zinc-700 p-3 rounded-md ${
                      comment.user.id === user?.id ? "ml-auto" : "mr-auto"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1 text-sm text-gray-500 dark:text-zinc-400">
                      <img
                        src={comment.user.image}
                        alt="avatar"
                        className="size-5 rounded-full"
                      />
                      <span className="font-medium text-gray-900 dark:text-white">
                        {comment.user.name}
                      </span>
                      <span className="text-xs text-gray-400 dark:text-zinc-600">
                        •{" "}
                        {format(
                          new Date(comment.createdAt),
                          "dd MMM yyyy, HH:mm"
                        )}
                      </span>
                    </div>
                    <p className="text-sm text-gray-900 dark:text-zinc-200">
                      {comment.content}
                    </p>
                    {comment.attachmentUrl && (
                      <div className="mt-2 pt-2 border-t border-gray-200 dark:border-zinc-700">
                        <strong className="text-xs text-blue-500">
                          Lampiran:
                        </strong>

                        {/* Asumsi Anda menyimpan attachmentType di DB */}
                        {comment.attachmentType &&
                        comment.attachmentType.includes("image") ? (
                          <img
                            src={comment.attachmentUrl}
                            alt="Lampiran Gambar"
                            className="max-w-full max-h-40 rounded-md mt-1 cursor-pointer"
                            // Opsional: tambahkan logika onClick untuk membuka modal gambar
                          />
                        ) : (
                          <a
                            href={comment.attachmentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-sm text-blue-500 hover:underline flex items-center gap-1"
                          >
                            <PaperClipIcon className="h-4 w-4" />
                            {comment.attachmentType
                              ? `Unduh ${comment.attachmentType}`
                              : "Unduh File"}
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-600 dark:text-zinc-500 mb-4 text-sm">
                Belum ada komentar. Jadilah yang pertama!
              </p>
            )}
          </div>

          {/* Add Comment */}
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
            <textarea
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Tulis komentar..."
              className="w-full dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-md p-2 text-sm text-gray-900 dark:text-zinc-200 resize-none focus:outline-none focus:ring-1 focus:ring-blue-600"
              rows={3}
            />
            <label
              htmlFor="attachment"
              className="inline-flex items-center px-3 py-2 bg-gray-100 rounded cursor-pointer hover:bg-gray-200"
            >
              <PaperClipIcon className="h-5 w-5 text-gray-600 mr-2" />
              <span className="text-sm text-gray-700"></span>
            </label>
            <input
              type="file"
              id="attachment"
              name="attachment"
              className="hidden"
              onChange={handleFileChange}
            />

            {/* Preview nama file */}
            {fileName && (
              <p className="text-sm text-gray-500">File terpilih: {fileName}</p>
            )}
            <button
              onClick={handleAddComment}
              className="bg-gradient-to-l from-blue-500 to-blue-600 transition-colors text-white text-sm px-5 py-2 rounded "
            >
              Kirim
            </button>
          </div>
        </div>
      </div>

      {/* Right: Task + Project Info */}
      <div className="w-full lg:w-1/2 flex flex-col gap-6">
        {/* Task Info */}
        <div className="p-5 rounded-md bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-800 ">
          <div className="mb-3">
            <h1 className="text-lg font-medium text-gray-900 dark:text-zinc-100">
              {task.title}
            </h1>
            <div className="flex flex-wrap gap-2 mt-2">
              <span className="px-2 py-0.5 rounded bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-zinc-300 text-xs">
                {task.status}
              </span>
              <span className="px-2 py-0.5 rounded bg-blue-200 dark:bg-blue-900 text-blue-900 dark:text-blue-300 text-xs">
                {task.type}
              </span>
              <span className="px-2 py-0.5 rounded bg-green-200 dark:bg-emerald-900 text-green-900 dark:text-emerald-300 text-xs">
                {task.priority}
              </span>
            </div>
          </div>

          {task.description && (
            <p className="text-sm text-gray-600 dark:text-zinc-400 leading-relaxed mb-4">
              {task.description}
            </p>
          )}

          <hr className="border-zinc-200 dark:border-zinc-700 my-3" />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-700 dark:text-zinc-300">
            <div className="flex items-center gap-2">
              <img
                src={task.assignee?.image}
                className="size-5 rounded-full"
                alt="avatar"
              />
              {task.assignee?.name || "Unassigned"}
            </div>
            <div className="flex items-center gap-2">
              <CalendarIcon className="size-4 text-gray-500 dark:text-zinc-500" />
              Tenggat : {format(new Date(task.due_date), "dd MMM yyyy")}
            </div>
          </div>
        </div>

        {/* Project Info */}
        {project && (
          <div className="p-4 rounded-md bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-200 border border-gray-300 dark:border-zinc-800 ">
            <p className="text-xl font-medium mb-4">Detail Project</p>
            <h2 className="text-gray-900 dark:text-zinc-100 flex items-center gap-2">
              {" "}
              <PenIcon className="size-4" /> {project.name}
            </h2>
            <p className="text-xs mt-3">
              Tanggal Mulai Project:{" "}
              {format(new Date(project.start_date), "dd MMM yyyy")}
            </p>
            <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-zinc-400 mt-3">
              <span>Status: {project.status}</span>
              <span>Prioritas: {project.priority}</span>
              <span>Progress: {project.progress}%</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskDetails;
