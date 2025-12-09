// server/middlewares/authMiddlewares.js

import jwt from 'jsonwebtoken';
import prisma from '../configs/prisma.js'; // Pastikan jalur ini benar
import 'dotenv/config'; // Impor dotenv jika Anda menggunakannya secara lokal

export const protect = async (req, res, next) => {
    let token;

    // 1. Cek keberadaan token di header Authorization
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            // Ambil token dari format "Bearer <token>"
            token = req.headers.authorization.split(' ')[1];
            
            // 2. Verifikasi Token menggunakan JWT_SECRET
            // 💡 FIX: Menggunakan jwt.verify()
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // 3. Cari pengguna di database menggunakan ID dari token
            const user = await prisma.user.findUnique({
                where: { id: decoded.userId }, // Asumsi token menyimpan ID pengguna di properti 'userId'
                select: { 
                    id: true, 
                    // Anda dapat memilih properti user lain yang Anda butuhkan
                }
            });

            if (!user) {
                return res.status(401).json({ message: "Pengguna tidak ditemukan." });
            }

            // 4. Menyuntikkan data user ke objek request
            // Ini akan membuat req.user tersedia di controller Anda
            req.user = { id: user.id }; 
            
            next(); // Lanjutkan ke controller

        } catch (error) {
            console.error("Authentication Error:", error);
            // Error ini menangkap token tidak valid/kadaluarsa, dll.
            return res.status(401).json({ message: "Token tidak valid atau kadaluarsa." });
        }
    }

    // Jika tidak ada token sama sekali
    if (!token) {
        return res.status(401).json({ message: "Tidak ada token, otorisasi ditolak." });
    }
};

// Pastikan Anda telah menginstal 'jsonwebtoken'