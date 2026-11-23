import prisma from "../configs/prisma.js";
import cloudinary from "../configs/cloudinary.js";
import fs from "fs";
import { getProjectAccess } from "../utils/access.js";

const removeTemp = (file) => {
    if (file?.path && fs.existsSync(file.path)) fs.unlinkSync(file.path);
};

const uploadToCloudinary = async (file) => {
    try {
        const result = await cloudinary.uploader.upload(file.path, {
            folder: "ontask/comments",
            resource_type: "auto",
        });
        return { url: result.secure_url, type: result.resource_type };
    } catch (error) {
        throw new Error("Upload lampiran gagal: " + error.message);
    } finally {
        removeTemp(file);
    }
};

// Only people in the task's workspace can read or write its comments.
const loadTaskAccess = async (userId, taskId) => {
    const task = await prisma.task.findUnique({ where: { id: taskId }, select: { projectId: true } });
    if (!task) return { error: [404, "Tugas tidak ditemukan"] };
    const access = await getProjectAccess(userId, task.projectId);
    if (!access?.inWorkspace) return { error: [403, "Kamu tidak punya akses ke tugas ini"] };
    return { access };
};

export const addComment = async (req, res) => {
    try {
        const userId = req.user.id;
        const { content = "", taskId } = req.body;
        const uploadedFile = req.file;

        if (!taskId) {
            removeTemp(uploadedFile);
            return res.status(400).json({ message: "taskId wajib diisi" });
        }
        if (!content.trim() && !uploadedFile) {
            return res.status(400).json({ message: "Komentar atau lampiran tidak boleh kosong" });
        }

        const { error } = await loadTaskAccess(userId, taskId);
        if (error) {
            removeTemp(uploadedFile);
            return res.status(error[0]).json({ message: error[1] });
        }

        let attachmentUrl = null;
        let attachmentType = null;
        if (uploadedFile) {
            const uploadResult = await uploadToCloudinary(uploadedFile);
            attachmentUrl = uploadResult.url;
            attachmentType = uploadResult.type;
        }

        const comment = await prisma.comment.create({
            data: { content: content.trim(), taskId, userId, attachmentUrl, attachmentType },
            include: { user: true },
        });

        res.status(201).json({ comment, message: "Komentar ditambahkan" });
    } catch (error) {
        console.error("Add Comment Error:", error);
        res.status(500).json({ message: error.message || "Internal server error" });
    }
};

export const getTaskComments = async (req, res) => {
    try {
        const { taskId } = req.params;
        const { error } = await loadTaskAccess(req.user.id, taskId);
        if (error) return res.status(error[0]).json({ message: error[1] });

        const comments = await prisma.comment.findMany({
            where: { taskId },
            include: { user: true },
            orderBy: { createdAt: "asc" },
        });
        res.json({ comments });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.code || error.message });
    }
};

// Authors can delete their own comments; team leads/admins can delete any in their project.
export const deleteComment = async (req, res) => {
    try {
        const userId = req.user.id;
        const { commentId } = req.params;

        const comment = await prisma.comment.findUnique({
            where: { id: commentId },
            include: { task: { select: { projectId: true } } },
        });
        if (!comment) return res.status(404).json({ message: "Komentar tidak ditemukan" });

        if (comment.userId !== userId) {
            const access = await getProjectAccess(userId, comment.task.projectId);
            if (!access?.isAdmin && !access?.isLead) {
                return res.status(403).json({ message: "Kamu hanya bisa menghapus komentarmu sendiri" });
            }
        }

        await prisma.comment.delete({ where: { id: commentId } });
        res.json({ commentId, message: "Komentar dihapus" });
    } catch (error) {
        console.log(error);
        res.status(500).json({ message: error.code || error.message });
    }
};
