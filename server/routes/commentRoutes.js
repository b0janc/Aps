import express from 'express';
import { addComment,getTaskComments } from '../controllers/commentController.js';
import { upload } from "../middlewares/uploadMiddleware.js";
import { protect } from "../middlewares/authMiddlewares.js";

const commentRouter = express.Router();
const upload = multer({ dest: 'uploads/' });
router.post(
    '/comments', 
    protect, // Middleware otentikasi
    upload.single('file'), // Nama field file harus 'file'
    commentController.addComment
);

commentRouter.post('/', addComment);
commentRouter.get('/:taskId', getTaskComments);


export default commentRouter;