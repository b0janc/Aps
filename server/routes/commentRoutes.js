// server/routes/commentRoutes.js

import express from 'express';
import multer from 'multer';
// 💡 PASTIKAN: Nama file ini benar (authMiddlewares.js vs authMiddleware.js)
import { protect } from '../middlewares/authMiddlewares.js'; 
import { addComment, getTaskComments } from '../controllers/commentController.js';

// 💡 Perbaikan: Deklarasi router
const commentRouter = express.Router(); 

// --- KONFIGURASI MULTER (Wajib /tmp di Serverless) ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, '/tmp'); // Path absolut
  },
  filename: (req, file, cb) => {
    const cleanName = file.originalname.replace(/\s+/g, '_');
    cb(null, Date.now() + '-' + cleanName);
  }
});

const upload = multer({ storage: storage });
// -----------------------------------------------

// Rute untuk POST/Menambah Komentar (Menggunakan Middleware)
// 💡 Perbaikan: Menggunakan '/' (karena router ini biasanya di-mount di /api/comments)
// 💡 Perbaikan: Memanggil fungsi addComment secara langsung
commentRouter.post(
    '/', 
    protect, 
    upload.single('attachment'), // Gunakan nama bidang file yang sesuai (misal: 'attachment')
    addComment
);

// Rute untuk GET/Mengambil Komentar berdasarkan Task ID
// 💡 Perbaikan: Menggunakan '/:taskId'
// 💡 Perbaikan: Memanggil fungsi getTaskComments secara langsung
commentRouter.get(
    '/:taskId', 
    protect, 
    getTaskComments
);

// 💡 Perbaikan: Ekspor variabel yang sudah dideklarasikan
export default commentRouter;