import { Routes, Route, Navigate } from "react-router-dom";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";
import { Toaster } from "react-hot-toast"; 

// --- 1. IMPORT SEMUA HALAMAN ---
import LandingPage from "./pages/LandingPage";
import SignInPage from "./pages/SignInPage";
import SignUpPage from "./pages/SignUpPage";
import Layout from "./pages/Layout";
import Dashboard from "./pages/Dashboard";
import Team from "./pages/Team";
import Projects from "./pages/Projects";
import ProjectDetails from "./pages/ProjectDetails";
import TaskDetails from "./pages/TaskDetails";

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

                    {/* --- PERBAIKAN DI SINI --- */}
                    {/* HAPUS '/dashboard' dari path anak, cukup tulis nama akhirnya saja */}
                    
                    {/* URL Asli: /dashboard/team */}
                    <Route path="/dashboard/team" element={<Team />} /> 

                    {/* URL Asli: /dashboard/projects */}
                    <Route path="/dashboard/projects" element={<Projects />} />

                    {/* URL Asli: /dashboard/projects/123 */}
                    <Route path="projects/:id" element={<ProjectDetails />} />

                    {/* URL Asli: /dashboard/tasks/123 */}
                    <Route path="tasks/:taskId" element={<TaskDetails />} />
                </Route>

                {/* Catch All */}
                <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
        </>
    );
};

export default App;