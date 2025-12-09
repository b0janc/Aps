import prisma from "../configs/prisma.js";
import cloudinary from "../configs/cloudinary.js";
import fs from 'fs';

const uploadToCloudinary = async (file) => {
    try {
        const result = await cloudinary.uploader.upload(file.path, {
            folder: "task_attachments", // Folder di Cloudinary
            resource_type: "auto", 
        });
        
        // Hapus file sementara setelah berhasil diunggah
        // (Ini penting untuk mencegah penumpukan di folder sementara Vercel)
        //fs.unlinkSync(file.path); 

        return {
            url: result.secure_url,
            type: result.resource_type // Simpan juga tipe sumber daya
        };

    } catch (error) {
        // Jika ada error, pastikan file lokal dihapus
        if (file && fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
        }
        throw new Error("Cloudinary upload failed: " + error.message);
    }
};

export const addComment = async (req, res) => {
    try {
        const {userId} = await req.auth();
        const {content, taskId} = req.body; 
        const uploadedFile = req.file;

        let attachmentUrl = null;
        let attachmentType = null;

        if (uploadedFile) {
            const uploadResult = await uploadToCloudinary(uploadedFile);
            attachmentUrl = uploadResult.url;
            attachmentType = uploadResult.type;
        }
        // 2. Simpan ke Database Neon (Prisma)
        const comment = await prisma.comment.create({
            data: {
                content,
                taskId,
                userId,
                attachmentUrl: attachmentUrl,     // URL dari Cloudinary
                attachmentType: attachmentType,   // Tipe file
            },
            include: { user: true }
        });

        res.status(201).json({ comment, message: "Comment added successfully" });

    } catch (error) {
        console.error("Add Comment Error:", error);
        res.status(500).json({ message: error.message || "Internal server error" });
    }
}

//get comments for a task
export const getTaskComments = async (req, res) => {
    try {
        const {taskId} = req.params;
        const comments = await prisma.comment.findMany({
            where: {taskId}, include: {user: true}
        })

        res.json({comments});
    } catch (error){
        console.log(error);
        res.status(500).json({message: error.code || error.message});
    }
}

