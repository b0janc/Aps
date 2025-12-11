import { Routes, Route, Navigate } from "react-router-dom";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";
import { Toaster } from "react-hot-toast"; 

// --- 1. IMPORT SEMUA HALAMAN (Wajib) ---
import LandingPage from "./pages/LandingPage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import Layout from "./pages/Layout";
import Dashboard from "./pages/Dashboard";
import Team from "./pages/Team";                // <-- Pastikan file ini ada
import Projects from "./pages/Projects";        // <-- Pastikan file ini ada
import ProjectDetails from "./pages/ProjectDetails"; // <-- Pastikan file ini ada
import TaskDetails from "./pages/TaskDetails";  // <-- Pastikan file ini ada

const App = () => {
    return (
        <>
            <Toaster />
            <Routes>
                {/* --- RUTE PUBLIK --- */}
                <Route path="/" element={<LandingPage />} />
                <Route path="/sign-in/*" element={<SignInPage />} />
                <Route path="/sign-up/*" element={<SignUpPage />} />

                {/* --- RUTE PROTEKSI (Dashboard) --- */}
                <Route
                    path="/dashboard"
                    element={
                        <>
                            <SignedIn>
                                {/* Layout ini WAJIB punya <Outlet/> di dalamnya */}
                                <Layout /> 
                            </SignedIn>
                            <SignedOut>
                                <RedirectToSignIn />
                            </SignedOut>
                        </>
                    }
                >
                    {/* Halaman Utama Dashboard */}
                    <Route index element={<Dashboard />} />

                    {/* --- ANAK RUTE (Ini yang kemarin hilang) --- */}
                    
                    {/* URL: /dashboard/team */}
                    <Route path="/dashboard/team" element={<Team />} />

                    {/* URL: /dashboard/projects */}
                    <Route path="/dashboard/projects" element={<Projects />} />

                    {/* URL: /dashboard/projects/123 (PENTING: Pakai :id) */}
                    <Route path="/dashboard/projects/:id" element={<ProjectDetails />} />

                    {/* URL: /dashboard/task-details */}
                    <Route path="/dashboard/tasks/:taskId" element={<TaskDetails />} />
                </Route>

                {/* Catch All: Jika alamat salah, balik ke Landing Page */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
};

export default App;