// server/routes/commentRoutes.js

import express from 'express';
import multer from 'multer'; // 1. Tambahkan Multer
import { protect } from '../middlewares/authMiddlewares.js';
import { addComment, getTaskComments } from '../controllers/commentController.js'; 

const commentRouter = express.Router();

// --- Konfigurasi Multer untuk Serverless ---
const storage = multer.diskStorage({
  // 💡 Wajib: Gunakan '/tmp' di lingkungan serverless
  destination: (req, file, cb) => {
    cb(null, '/tmp'); 
  },
  filename: (req, file, cb) => {
    const cleanName = file.originalname.replace(/\s+/g, '_');
    cb(null, Date.now() + '-' + cleanName);
  }
});
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 1024 * 1024 * 5 } // Batasi ukuran file (contoh: 5MB)
});
// ------------------------------------------

// Rute POST untuk menambah komentar
commentRouter.post(
    '/', 
    protect, 
    // 2. Middleware Multer: 'attachment' adalah nama field di form-data client
    upload.single('attachment'), 
    addComment 
);

// Rute GET (Tidak ada perubahan)
commentRouter.get('/:taskId', protect, getTaskComments);

export default commentRouter;