import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useUser } from "@clerk/clerk-react";

export default function StatsGrid() {
    const currentWorkspace = useSelector(
        (state) => state?.workspace?.currentWorkspace || null
    );

    // Dapatkan user yang sedang login untuk filter "Tugas Saya" yang akurat
    // Asumsi: state user ada di auth slice. Jika tidak, sesuaikan.
    const { user: currentUser } = useUser();

    const [stats, setStats] = useState({
        totalProjects: 0,
        completedProjects: 0,
        myTasks: 0,
        overdueTasks: 0,
    });

    const statCards = [
        { label: "Project", value: stats.totalProjects, desc: "di workspace ini" },
        { label: "Selesai", value: stats.completedProjects, desc: "project ditutup" },
        { label: "Tugas saya", value: stats.myTasks, desc: "ditugaskan ke kamu" },
        { label: "Terlambat", value: stats.overdueTasks, desc: stats.overdueTasks > 0 ? "lewat tenggat, belum selesai" : "tidak ada yang lewat tenggat", alert: stats.overdueTasks > 0 },
    ];

    useEffect(() => {
        if (currentWorkspace) {
            const projects = currentWorkspace.projects || [];

            // Hitung statistik
            const total = projects.length;

            // Hitung Project Selesai (Berdasarkan Status Project)
            const completed = projects.filter(
                (p) => p.status === "COMPLETED" || p.status === "DONE"
            ).length;

            // Hitung Tugas Saya (Mencari task di semua project)
            // Catatan: Pastikan logika pencocokan email/id user sesuai data Anda
            const myTasksCount = projects.reduce((acc, project) => {
                const tasks = project.tasks || [];
                // Fallback: jika currentUser null, pakai owner workspace (seperti kode lama)
                return acc + tasks.filter((t) => t.assigneeId === currentUser?.id && t.status !== "DONE").length;
            }, 0);

            // Hitung Tugas Terlambat
            const overdueCount = projects.reduce((acc, project) => {
                const tasks = project.tasks || [];
                const now = new Date();
                return acc + tasks.filter((t) => {
                    if (!t.due_date || t.status === "DONE" || t.status === "COMPLETED") return false;
                    return new Date(t.due_date) < now;
                }).length;
            }, 0);

            setStats({
                totalProjects: total,
                completedProjects: completed,
                myTasks: myTasksCount,
                overdueTasks: overdueCount,
            });
        }
    }, [currentWorkspace, currentUser]);

    return (
        <dl className="grid grid-cols-2 lg:grid-cols-4 border-y border-zinc-900/90 dark:border-zinc-700">
            {statCards.map((item, index) => (
                <div
                    key={item.label}
                    className={`py-5 pr-4 ${index > 0 ? "lg:pl-6 lg:border-l" : ""} ${index % 2 === 1 ? "pl-4 border-l lg:pl-6" : ""} ${index > 1 ? "border-t lg:border-t-0" : ""} border-zinc-200 dark:border-zinc-800`}
                >
                    <dt className="eyebrow flex items-center gap-2">
                        {item.alert && <span className="size-1.5 rounded-full bg-red-500" />}
                        {item.label}
                    </dt>
                    <dd className={`num text-4xl sm:text-5xl font-medium tracking-tight mt-3 ${item.alert ? "text-red-600 dark:text-red-400" : "text-zinc-900 dark:text-zinc-50"}`}>
                        {String(item.value).padStart(2, "0")}
                    </dd>
                    <dd className="text-xs text-zinc-500 dark:text-zinc-400 mt-1.5">{item.desc}</dd>
                </div>
            ))}
        </dl>
    );
}
