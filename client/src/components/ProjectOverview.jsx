import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import { useSelector } from "react-redux";
import CreateProjectDialog from "./CreateProjectDialog";

const projectStatusStyle = {
    PLANNING: { label: "Perencanaan", dot: "bg-zinc-400" },
    ACTIVE: { label: "Aktif", dot: "bg-emerald-500" },
    ON_HOLD: { label: "Ditahan", dot: "bg-amber-500" },
    COMPLETED: { label: "Selesai", dot: "bg-zinc-900 dark:bg-zinc-100" },
    CANCELLED: { label: "Dibatalkan", dot: "bg-red-500" },
};

const ProjectOverview = () => {
    const currentWorkspace = useSelector((state) => state?.workspace?.currentWorkspace || null);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [projects, setProjects] = useState([]);

    useEffect(() => {
        setProjects(currentWorkspace?.projects || []);
    }, [currentWorkspace]);

    if (!currentWorkspace) return null;

    return (
        <section className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden">
            <div className="px-5 h-12 border-b border-zinc-200 dark:border-zinc-800 flex items-center justify-between">
                <h2 className="text-[15px] font-semibold text-zinc-900 dark:text-zinc-100">
                    Project <span className="num text-xs font-normal text-zinc-400 ml-1">{projects.length}</span>
                </h2>
                <Link to="/dashboard/projects" className="text-xs text-zinc-500 hover:text-blue-600 dark:text-zinc-400 dark:hover:text-blue-400 flex items-center gap-1">
                    Semua project <ArrowUpRight className="size-3.5" />
                </Link>
            </div>

            {projects.length === 0 ? (
                <div className="px-6 py-14 max-w-md">
                    <p className="text-zinc-900 dark:text-zinc-100 font-medium">Workspace ini masih kosong.</p>
                    <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                        Satu project berisi papan tugas, kalender, dan laporannya sendiri. Mulai dari yang sedang dikerjakan minggu ini.
                    </p>
                    <button onClick={() => setIsDialogOpen(true)} className="mt-5 px-4 h-9 text-sm font-medium bg-blue-500 hover:bg-blue-600 text-white rounded-full transition-colors">
                        Buat project pertama
                    </button>
                    <CreateProjectDialog isDialogOpen={isDialogOpen} setIsDialogOpen={setIsDialogOpen} />
                </div>
            ) : (
                <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {projects.slice(0, 5).map((project) => {
                        const status = projectStatusStyle[project.status] || projectStatusStyle.PLANNING;
                        const progress = project.progress || 0;
                        return (
                            <li key={project.id}>
                                <Link
                                    to={`/dashboard/projects/projectsDetail?id=${project.id}&tab=tasks`}
                                    className="group grid grid-cols-[1fr_auto] sm:grid-cols-[1fr_120px_140px] items-center gap-x-6 gap-y-2 px-5 py-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/40"
                                >
                                    <div className="min-w-0">
                                        <h3 className="font-sans tracking-normal text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                                            {project.name}
                                        </h3>
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate mt-0.5">
                                            {project.description || "Tanpa deskripsi"}
                                            {project.end_date && (
                                                <span className="num"> · tenggat {format(new Date(project.end_date), "d MMM", { locale: localeID })}</span>
                                            )}
                                        </p>
                                    </div>

                                    <span className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                                        <span className={`size-1.5 rounded-full ${status.dot}`} />
                                        {status.label}
                                    </span>

                                    <div className="col-span-2 sm:col-span-1 flex items-center gap-3">
                                        <div className="flex-1 h-1 bg-zinc-200 dark:bg-zinc-800">
                                            <div className="h-1 bg-blue-500" style={{ width: `${progress}%` }} />
                                        </div>
                                        <span className="num text-[11px] text-zinc-500 w-8 text-right">{progress}%</span>
                                    </div>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            )}
        </section>
    );
};

export default ProjectOverview;
