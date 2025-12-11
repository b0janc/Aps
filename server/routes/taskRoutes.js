// server/routes/taskRoutes.js
import express from 'express';
import { createTask, updateTask, deleteTask, getTask } from '../controllers/taskController.js'; // <-- Import getTask
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/', protect, createTask);
router.put('/:id', protect, updateTask);
router.delete('/:id', protect, deleteTask); // Perbaikan: deleteTask biasanya butuh /:id

// --- TAMBAHKAN BARIS INI ---
router.get('/:id', protect, getTask); 

export default router;