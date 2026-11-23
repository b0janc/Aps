import { Link } from "react-router-dom";
import { PRIORITY, PROJECT_STATUS, fmtDate, isOverdue, projectUrl } from "../lib/taskMeta";

const ProjectCard = ({ project }) => {
    const status = PROJECT_STATUS[project.status] || PROJECT_STATUS.PLANNING;
    const tasks = project.tasks || [];
    const done = tasks.filter((t) => t.status === "DONE").length;
    const late = tasks.filter(isOverdue).length;
    const progress = project.progress || 0;
    const members = project.members || [];

    return (
        <Link
            to={projectUrl(project.id)}
            className="group flex flex-col bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-zinc-900 dark:hover:border-zinc-500 rounded-lg p-5"
        >
            <div className="flex items-center justify-between mb-3">
                <span className="flex items-center gap-1.5 text-xs text-zinc-600 dark:text-zinc-400">
                    <span className={`size-1.5 rounded-full ${status.dot}`} /> {status.label}
                </span>
                <span className="font-mono text-[10px] uppercase text-zinc-400">{PRIORITY[project.priority]?.label}</span>
            </div>

            <h3 className="font-sans tracking-normal text-base font-semibold text-zinc-900 dark:text-zinc-100 truncate group-hover:text-blue-600 dark:group-hover:text-blue-400">
                {project.name}
            </h3>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm line-clamp-2 mt-1 min-h-10">
                {project.description || "Tanpa deskripsi"}
            </p>

            <div className="mt-5 flex items-center gap-3">
                <div className="flex-1 h-1 bg-zinc-200 dark:bg-zinc-800"><div className="h-1 bg-blue-500" style={{ width: `${progress}%` }} /></div>
                <span className="num text-[11px] text-zinc-500 w-8 text-right">{progress}%</span>
            </div>

            <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-500">
                <span className="num">
                    {done}/{tasks.length} tugas
                    {late > 0 && <span className="text-red-600 dark:text-red-400 font-semibold"> · {late} telat</span>}
                </span>
                <span className="flex items-center gap-2">
                    {project.end_date && <span className="num">{fmtDate(project.end_date, "d MMM")}</span>}
                    <span className="flex -space-x-1.5">
                        {members.slice(0, 3).map((m) =>
                            m.user?.image
                                ? <img key={m.userId || m.id} src={m.user.image} alt={m.user?.name} title={m.user?.name} className="size-5 rounded-full ring-2 ring-white dark:ring-zinc-900" />
                                : <span key={m.userId || m.id} className="size-5 rounded-full bg-zinc-200 dark:bg-zinc-700 ring-2 ring-white dark:ring-zinc-900" />
                        )}
                        {members.length > 3 && <span className="num size-5 rounded-full bg-zinc-100 dark:bg-zinc-800 ring-2 ring-white dark:ring-zinc-900 text-[9px] flex items-center justify-center">+{members.length - 3}</span>}
                    </span>
                </span>
            </div>
        </Link>
    );
};

export default ProjectCard;
