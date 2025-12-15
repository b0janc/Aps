import { useEffect, useState } from 'react';
import { CheckSquareIcon, ChevronDownIcon, ChevronRightIcon, CalendarClock } from 'lucide-react'; // Saya tambah CalendarClock untuk empty state
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';

function MyTasksSidebar() {
    const { user } = useUser();
    const { currentWorkspace } = useSelector((state) => state.workspace);
    const [showMyTasks, setShowMyTasks] = useState(true); // Default true agar user langsung lihat tugasnya
    const [myTasks, setMyTasks] = useState([]);

    const toggleMyTasks = () => setShowMyTasks(prev => !prev);

    const getTaskStatusColor = (status) => {
        switch (status) {
            case 'DONE':
                return 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]'; // Tambah efek glow
            case 'IN_PROGRESS':
                return 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]';
            case 'TODO':
                return 'bg-gray-400 dark:bg-zinc-500';
            default:
                return 'bg-gray-300 dark:bg-zinc-600';
        }
    };

    const fetchUserTasks = () => {
        const userId = user?.id || '';
        if (!userId || !currentWorkspace) return;
        
        // Ambil semua tugas dari semua proyek di workspace ini
        const currentWorkspaceTasks = currentWorkspace.projects.flatMap((project) => {
            // Pastikan task & assignee ada sebelum filter
            return project.tasks.filter((task) => task?.assignee?.id === userId);
        });

        setMyTasks(currentWorkspaceTasks);
    }

    useEffect(() => {
        fetchUserTasks();
    }, [currentWorkspace, user]); 

    return (
        <div className="mt-2">
            {/* --- HEADER --- */}
            {/* Menggunakan style yang sama dengan ProjectSidebar */}
            <button 
                onClick={toggleMyTasks} 
                className="w-full flex items-center justify-between px-6 py-2 group mb-1 cursor-pointer"
            >
                <div className="flex items-center gap-2">
                    <h3 className="text-[11px] font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-widest transition-colors group-hover:text-gray-600 dark:group-hover:text-zinc-300">
                        Tugas Saya
                    </h3>
                    {/* Badge Counter */}
                    {myTasks.length > 0 && (
                        <span className="flex items-center justify-center h-4 min-w-[16px] px-1 text-[10px] font-bold text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-900/20 rounded-full">
                            {myTasks.length}
                        </span>
                    )}
                </div>

                {/* Chevron dengan animasi rotasi */}
                <ChevronRightIcon 
                    className={`size-3.5 text-gray-400 dark:text-zinc-600 transition-transform duration-200 ${showMyTasks ? 'rotate-90' : ''}`} 
                    strokeWidth={1.5}
                />
            </button>

            {/* --- TASK LIST --- */}
            <div className={`transition-all duration-300 overflow-hidden ${showMyTasks ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}>
                <div className="px-3">
                    <div className="space-y-0.5 border-l border-gray-200 dark:border-zinc-800/60 ml-3 pl-3 py-1">
                        {myTasks.length === 0 ? (
                            <div className="flex flex-col items-center justify-center py-4 px-2 text-center border border-dashed border-gray-200 dark:border-zinc-800 rounded-lg bg-gray-50/50 dark:bg-zinc-900/20">
                                <CalendarClock className="size-4 text-gray-300 dark:text-zinc-600 mb-1" />
                                <span className="text-[10px] text-gray-400 dark:text-zinc-500">Tidak ada tugas aktif</span>
                            </div>
                        ) : (
                            myTasks.map((task) => (
                                <Link 
                                    key={task.id} 
                                    to={`/dashboard/tasks/taskDetails?projectId=${task.projectId}&taskId=${task.id}`} 
                                    className="group block rounded-lg transition-all duration-200 hover:bg-gray-50 dark:hover:bg-zinc-800/50" 
                                >
                                    <div className="flex items-start gap-3 px-2 py-2 w-full min-w-0">
                                        
                                        {/* Status Indicator Dot */}
                                        <div className={`mt-1 w-2 h-2 rounded-full flex-shrink-0 transition-all ${getTaskStatusColor(task.status)}`} />
                                        
                                        <div className="flex-1 min-w-0">
                                            <p className="text-xs font-medium text-gray-600 dark:text-zinc-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 truncate transition-colors">
                                                {task.title}
                                            </p>
                                            <div className="flex items-center gap-1.5 mt-0.5">
                                                <p className="text-[10px] text-gray-400 dark:text-zinc-600 uppercase tracking-wide">
                                                    {task.status.replace('_', ' ')}
                                                </p>
                                                {/* Optional: Project Name Hint if needed */}
                                                {/* <span className="text-[9px] text-gray-300">•</span>
                                                <span className="text-[9px] text-gray-400 truncate max-w-[60px]">Project Name</span> */}
                                            </div>
                                        </div>
                                    </div>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default MyTasksSidebar;