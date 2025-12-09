import express from 'express';
import multer from 'multer'; // WAJIB import ini
import { protect } from "../middlewares/authMiddleware.js"; // Pastikan ejaan file middleware benar
import * as commentController from '../controllers/commentController.js';

const router = express.Router();

// --- KONFIGURASI MULTER (VERCEL SAFE) ---
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    // Gunakan '/tmp' agar bisa jalan di Vercel
    cb(null, '/tmp'); 
  },
  filename: (req, file, cb) => {
    // Bersihkan nama file dari spasi
    const uniqueName = Date.now() + '-' + file.originalname.replace(/\s/g, '_');
    cb(null, uniqueName);
  }
});

const upload = multer({ storage: storage });
// ----------------------------------------

// Route POST: Menambah komentar dengan file attachment
// Endpoint: /api/comments
router.post(
    '/comments', 
    protect, 
    upload.single('file'), // Middleware Multer menangani file di sini
    commentController.addComment
);

// Route GET: Mengambil komentar berdasarkan taskId
// Endpoint: /api/comments/:taskId
router.get('/comments/:taskId', protect, commentController.getTaskComments);

export default router;