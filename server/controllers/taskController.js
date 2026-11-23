import prisma from "../configs/prisma.js";
import { inngest } from "../inngest/index.js";
import {
    ENUMS,
    getProjectAccess,
    pickEnum,
    recomputeProjectProgress,
    toDateOrNull,
} from "../utils/access.js";

const taskInclude = { assignee: true, comments: { include: { user: true } } };

// Assignee must belong to the project (member or team lead).
const isAssignable = (project, userId) =>
    project.team_lead === userId || project.members.some((m) => m.userId === userId);

// ==========================================
// CREATE TASK
// ==========================================
export const createTask = async (req, res) => {
    try {
        const { userId } = await req.auth();
        const { projectId, title, description, type, status, priority, assigneeId } = req.body;
        const dueDate = req.body.due_date ?? req.body.dueDate;

        if (!projectId || !title?.trim()) {
            return res.status(400).json({ message: "Judul dan project wajib diisi" });
        }

        const access = await getProjectAccess(userId, projectId);
        if (!access) return res.status(404).json({ message: "Project tidak ditemukan" });
        if (!access.isMember && !access.isAdmin) {
            return res.status(403).json({ message: "Hanya anggota project yang bisa membuat tugas" });
        }

        // Empty assignee → the creator takes it.
        const finalAssignee = assigneeId || userId;
        if (finalAssignee !== userId && !isAssignable(access.project, finalAssignee)) {
            return res.status(400).json({ message: "Penerima tugas harus anggota project" });
        }

        const task = await prisma.task.create({
            data: {
                projectId,
                title: title.trim(),
                description: description?.trim() || null,
                priority: pickEnum(priority, ENUMS.priority, "MEDIUM"),
                status: pickEnum(status, ENUMS.taskStatus, "TODO"),
                type: pickEnum(type, ENUMS.taskType, "TASK"),
                assigneeId: finalAssignee,
                due_date: toDateOrNull(dueDate),
            },
            include: taskInclude,
        });

        const progress = await recomputeProjectProgress(projectId);

        // Email is best-effort: a broken SMTP/Inngest setup must not fail task creation.
        if (finalAssignee !== userId) {
            inngest
                .send({ name: "app/task.assigned", data: { taskId: task.id, origin: req.get("origin") } })
                .catch((err) => console.error("Inngest send failed:", err.message));
        }

        res.status(201).json({ task, progress, message: "Tugas dibuat" });
    } catch (error) {
        console.error("Create Task Error:", error);
        res.status(500).json({ message: error.message || "Internal server error" });
    }
};

// ==========================================
// UPDATE TASK
// ==========================================
export const updateTask = async (req, res) => {
    try {
        const { id } = req.params;
        const { userId } = await req.auth();

        const task = await prisma.task.findUnique({ where: { id } });
        if (!task) return res.status(404).json({ message: "Tugas tidak ditemukan" });

        const access = await getProjectAccess(userId, task.projectId);
        if (!access) return res.status(404).json({ message: "Project tidak ditemukan" });

        const canManage = access.isLead || access.isAdmin;
        const isAssignee = task.assigneeId === userId;
        if (!canManage && !isAssignee && !access.isMember) {
            return res.status(403).json({ message: "Kamu tidak punya akses ke tugas ini" });
        }

        // Whitelist: only these fields can change. Members who aren't lead/admin
        // may move the status of tasks; everything else needs manage rights or assignee.
        const body = req.body;
        const data = {};
        if (body.status !== undefined) data.status = pickEnum(body.status, ENUMS.taskStatus, task.status);

        if (canManage || isAssignee) {
            if (body.title !== undefined) {
                if (!String(body.title).trim()) return res.status(400).json({ message: "Judul tidak boleh kosong" });
                data.title = String(body.title).trim();
            }
            if (body.description !== undefined) data.description = String(body.description || "").trim() || null;
            if (body.type !== undefined) data.type = pickEnum(body.type, ENUMS.taskType, task.type);
            if (body.priority !== undefined) data.priority = pickEnum(body.priority, ENUMS.priority, task.priority);
            if (body.due_date !== undefined) data.due_date = toDateOrNull(body.due_date);
        }

        if (body.assigneeId !== undefined && body.assigneeId !== task.assigneeId) {
            if (!canManage) return res.status(403).json({ message: "Hanya team lead atau admin yang bisa memindah penugasan" });
            if (!isAssignable(access.project, body.assigneeId)) {
                return res.status(400).json({ message: "Penerima tugas harus anggota project" });
            }
            data.assigneeId = body.assigneeId;
        }

        const updatedTask = await prisma.task.update({ where: { id }, data, include: taskInclude });

        const progress = data.status !== undefined
            ? await recomputeProjectProgress(task.projectId)
            : access.project.progress;

        if (data.assigneeId && data.assigneeId !== userId) {
            inngest
                .send({ name: "app/task.assigned", data: { taskId: id, origin: req.get("origin") } })
                .catch((err) => console.error("Inngest send failed:", err.message));
        }

        res.json({ task: updatedTask, progress, message: "Tugas diperbarui" });
    } catch (error) {
        console.error("Update Task Error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

// ==========================================
// DELETE TASK(S)
// ==========================================
export const deleteTask = async (req, res) => {
    try {
        const { userId } = await req.auth();
        const { taskIds } = req.body;

        if (!Array.isArray(taskIds) || taskIds.length === 0) {
            return res.status(400).json({ message: "Tidak ada tugas yang dipilih" });
        }

        const tasks = await prisma.task.findMany({ where: { id: { in: taskIds } } });
        if (tasks.length === 0) return res.status(404).json({ message: "Tugas tidak ditemukan" });

        const projectIds = [...new Set(tasks.map((t) => t.projectId))];
        if (projectIds.length > 1) {
            return res.status(400).json({ message: "Hapus tugas dari satu project sekaligus" });
        }

        const access = await getProjectAccess(userId, projectIds[0]);
        if (!access) return res.status(404).json({ message: "Project tidak ditemukan" });
        if (!access.isLead && !access.isAdmin) {
            return res.status(403).json({ message: "Hanya team lead atau admin yang bisa menghapus tugas" });
        }

        await prisma.task.deleteMany({ where: { id: { in: tasks.map((t) => t.id) } } });
        const progress = await recomputeProjectProgress(projectIds[0]);

        res.json({ projectId: projectIds[0], taskIds: tasks.map((t) => t.id), progress, message: `${tasks.length} tugas dihapus` });
    } catch (error) {
        console.error("Delete Task Error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
