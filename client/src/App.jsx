// src/App.jsx
import { Routes, Route, Navigate } from "react-router-dom";
import { SignedIn, SignedOut, RedirectToSignIn } from "@clerk/clerk-react";

// Import halaman
import LandingPage from "./pages/LandingPage";
import SignInPage from "./pages/SignInPage"; // <-- Import ini
import SignUpPage from "./pages/SignUpPage"; // <-- Import ini
import Layout from "./pages/Layout";
import Dashboard from "./pages/Dashboard";
// ... import halaman lainnya

const App = () => {
    return (
        <Routes>
            {/* 1. PUBLIC ROUTES (Bisa diakses siapa saja) */}
            <Route path="/" element={<LandingPage />} />
            
            {/* Tambahkan rute login & register di sini: */}
            <Route path="/sign-in/*" element={<SignInPage />} />
            <Route path="/sign-up/*" element={<SignUpPage />} />

            {/* 2. PROTECTED ROUTES (Hanya member) */}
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
                <Route index element={<Dashboard />} />
                {/* ... anak rute dashboard lainnya ... */}
            </Route>

            {/* Catch All */}
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default App;