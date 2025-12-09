// server/server.js (Perbaikan untuk Clerk)
import express from 'express';
import 'dotenv/config';
import cors from 'cors';
// 💡 Perbaikan: Impor wrapper otentikasi Clerk
import { clerkMiddleware, getAuth } from '@clerk/express'; 
import { serve } from "inngest/express";
import { inngest, functions } from "./inngest/index.js";
import workspaceRouter from './routes/workspaceRoutes.js';
// ❌ HAPUS: import { protect } from './middlewares/authMiddlewares.js';
import projectRouter from './routes/projectRoutes.js';
import taskRouter from './routes/taskRoutes.js';
import commentRouter from './routes/commentRoutes.js';


const app = express();

app.use(express.json());
app.use(cors());

// 💡 FIX 1: Gunakan CLERK_SECRET_KEY, bukan CLERK_API_KEY
app.use(clerkMiddleware({ apiKey: process.env.CLERK_SECRET_KEY })); 

app.get('/',(req,res)=>res.send('Server Is Live'));

app.use("/api/inngest", serve({ client: inngest, functions }));

// 💡 FIX 2: Buat middleware untuk memaksa otentikasi dan menyuntikkan req.user.id
const clerkProtect = (req, res, next) => {
    // getAuth() tersedia karena clerkMiddleware sudah dipanggil di atas
    const { userId } = getAuth(req);
    
    if (!userId) {
        // Jika tidak ada userId, kirim 401
        return res.status(401).json({ message: "Unauthorized. Please log in." });
    }
    
    // Suntikkan ID ke req.user agar controller dapat mengaksesnya
    req.user = { id: userId }; 
    next();
};

// Routes - Gunakan clerkProtect untuk otentikasi
app.use("/api/workspaces", clerkProtect, workspaceRouter);
app.use("/api/projects", clerkProtect, projectRouter)
app.use("/api/tasks", clerkProtect, taskRouter)
app.use("/api/comments", clerkProtect, commentRouter)


const PORT = process.env.PORT || 5000
app.listen(PORT,()=> console.log(`Server running on port ${PORT}`))