// server/controllers/commentController.js

import prisma from "../configs/prisma.js";
import cloudinary from "../configs/cloudinary.js";
import fs from 'fs'; // Wajib untuk menghapus file sementara

// 💡 Fungsi Pembantu: Mengunggah ke Cloudinary dan Menghapus File Lokal
const uploadToCloudinary = async (file) => {
    try {
        const result = await cloudinary.uploader.upload(file.path, {
            folder: "nama_folder_proyek", 
            resource_type: "auto", // Biarkan Cloudinary mendeteksi tipe file (image/video)
        });
        
        // Wajib: Hapus file sementara dari folder /tmp
        fs.unlinkSync(file.path); 

        return {
            url: result.secure_url,
            type: result.resource_type
        };

    } catch (error) {
        // Pastikan file dihapus meskipun unggahan gagal
        if (file && fs.existsSync(file.path)) {
            fs.unlinkSync(file.path);
        }
        throw new Error("Cloudinary upload failed: " + error.message);
    }
};

export const addComment = async (req, res) => {
    try {
        const userId = req.user.id; // Asumsi: sudah disuntikkan oleh middleware 'protect'
        const {content, taskId} = req.body; 
        
        // 1. Ambil file yang diproses Multer
        const uploadedFile = req.file; 

        let attachmentUrl = null;
        let attachmentType = null;

        // 2. Lakukan Unggahan Jika Ada File
        if (uploadedFile) {
            const uploadResult = await uploadToCloudinary(uploadedFile);
            attachmentUrl = uploadResult.url;
            attachmentType = uploadResult.type;
        }

        // 3. Simpan ke Database (Prisma)
        const comment = await prisma.comment.create({
            data: {
                content,
                taskId,
                userId,
                attachmentUrl: attachmentUrl,     // Simpan URL Cloudinary
                attachmentType: attachmentType,   // Simpan Tipe File
            },
            include: { user: true }
        });

        res.status(201).json({ comment, message: "Comment added successfully" });

    } catch (error) {
        console.error("Add Comment Error:", error);
        res.status(500).json({ message: error.message || "Internal server error" });
    }
}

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