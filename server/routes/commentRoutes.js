import express from 'express';
import multer from 'multer';
import os from 'os';
import { addComment, deleteComment, getTaskComments } from '../controllers/commentController.js';

const commentRouter = express.Router();

// Serverless hosts only allow writing to the OS temp dir (/tmp on Vercel).
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, os.tmpdir()),
  filename: (req, file, cb) => {
    const cleanName = file.originalname.replace(/[^\w.-]+/g, '_');
    cb(null, Date.now() + '-' + cleanName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB
});

// Turn multer's "file too large" into a readable 400 instead of a 500.
const uploadSingle = (req, res, next) =>
  upload.single('file')(req, res, (err) => {
    if (err?.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Lampiran maksimal 5 MB' });
    if (err) return res.status(400).json({ message: err.message });
    next();
  });

// `protect` is already applied in server.js for /api/comments.
commentRouter.post('/', uploadSingle, addComment);
commentRouter.get('/:taskId', getTaskComments);
commentRouter.delete('/:commentId', deleteComment);

export default commentRouter;
