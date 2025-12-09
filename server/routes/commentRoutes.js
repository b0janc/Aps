import express from 'express';
import { addComment,getTaskComments } from '../controllers/commentController.js';
import { upload } from "../middlewares/uploadMiddleware.js";
import { protect } from "../middlewares/authMiddlewares.js";
import * as commentController from '../controllers/commentController.js';

const commentRouter = express.Router();
const upload = multer({ dest: 'uploads/' });
commentRouter.post(
    '/comments', 
    protect, // Middleware otentikasi
    upload.single('file'), // Nama field file harus 'file'
    commentController.addComment
);

commentRouter.post('/', addComment);
commentRouter.get('/:taskId', getTaskComments);


export default commentRouter;