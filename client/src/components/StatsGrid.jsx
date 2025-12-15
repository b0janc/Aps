import { FolderOpen, CheckCircle, ListTodo, AlertOctagon, TrendingUp } from "lucide-react";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

export default function StatsGrid() {
    const currentWorkspace = useSelector(
        (state) => state?.workspace?.currentWorkspace || null
    );

    // Dapatkan user yang sedang login untuk filter "Tugas Saya" yang akurat
    // Asumsi: state user ada di auth slice. Jika tidak, sesuaikan.
    const currentUser = useSelector((state) => state?.auth?.user || null); 

    const [stats, setStats] = useState({
        totalProjects: 0,
        completedProjects: 0,
        myTasks: 0,
        overdueTasks: 0,
    });

    const statCards = [
        {
            icon: FolderOpen,
            label: "Total Project",
            value: stats.totalProjects,
            desc: "Project aktif saat ini",
            color: "blue",
            bgClass: "bg-blue-500/10 text-blue-600 dark:bg-blue-500/20 dark:text-blue-400",
        },
        {
            icon: CheckCircle,
            label: "Project Selesai",
            value: stats.completedProjects,
            desc: "Terselesaikan dengan baik",
            color: "emerald",
            bgClass: "bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400",
        },
        {
            icon: ListTodo,
            label: "Tugas Saya",
            value: stats.myTasks,
            desc: "Ditugaskan kepada Anda",
            color: "violet",
            bgClass: "bg-violet-500/10 text-violet-600 dark:bg-violet-500/20 dark:text-violet-400",
        },
        {
            icon: AlertOctagon,
            label: "Tugas Terlambat",
            value: stats.overdueTasks,
            desc: "Perlu perhatian segera",
            color: "amber",
            bgClass: "bg-amber-500/10 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400",
        },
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
                const targetEmail = currentUser?.email || currentWorkspace.owner.email;
                return acc + tasks.filter((t) => t.assignee?.email === targetEmail).length;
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
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            {statCards.map((item, index) => (
                <div 
                    key={index} 
                    className="group bg-white dark:bg-zinc-900 rounded-2xl p-5 border border-gray-100 dark:border-zinc-800 shadow-sm hover:shadow-md transition-all duration-300 hover:-translate-y-1"
                >
                    <div className="flex justify-between items-start mb-4">
                        {/* Icon Container */}
                        <div className={`p-3 rounded-xl ${item.bgClass} transition-transform group-hover:scale-110`}>
                            <item.icon size={22} className="stroke-[2.5px]" />
                        </div>
                        
                        {/* Opsional: Trend Icon (Hiasan visual) */}
                        <div className="opacity-0 group-hover:opacity-100 transition-opacity text-gray-300 dark:text-zinc-600">
                             <TrendingUp size={16} />
                        </div>
                    </div>

                    <div>
                        <h4 className="text-sm font-medium text-gray-500 dark:text-zinc-400 mb-1">
                            {item.label}
                        </h4>
                        <div className="flex items-baseline gap-2">
                            <span className="text-3xl font-extrabold text-gray-900 dark:text-white tracking-tight">
                                {item.value}
                            </span>
                        </div>
                        <p className="text-xs text-gray-400 dark:text-zinc-500 mt-2 font-medium">
                            {item.desc}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    );
}