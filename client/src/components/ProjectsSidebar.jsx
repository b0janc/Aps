import { useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { ChevronRightIcon, SettingsIcon, KanbanIcon, ChartColumnIcon, CalendarIcon, ArrowRightIcon } from 'lucide-react';
import { shallowEqual, useSelector } from 'react-redux';

const ProjectSidebar = () => {

    const location = useLocation();

    const [expandedProjects, setExpandedProjects] = useState(new Set());
    const [searchParams] = useSearchParams();

    const projects = useSelector(
        (state) => state?.workspace?.currentWorkspace?.projects || [],
        shallowEqual,
    );

    const getProjectSubItems = (projectId) => [
        { title: 'Tugas', icon: KanbanIcon, url: `/dashboard/projects/projectsDetail?id=${projectId}&tab=tasks` },
        { title: 'Analisa', icon: ChartColumnIcon, url: `/dashboard/projects/projectsDetail?id=${projectId}&tab=analytics` },
        { title: 'Kalender', icon: CalendarIcon, url: `/dashboard/projects/projectsDetail?id=${projectId}&tab=calendar` },
        { title: 'Pengaturan', icon: SettingsIcon, url: `/dashboard/projects/projectsDetail?id=${projectId}&tab=settings` }
    ];

    const toggleProject = (id) => {
        const newSet = new Set(expandedProjects);
        newSet.has(id) ? newSet.delete(id) : newSet.add(id);
        setExpandedProjects(newSet);
    };

    return (
        <div className="mt-6">
            {/* --- HEADER --- */}
            <div className="flex items-center justify-between px-6 py-2 group mb-1">
                <h3 className="eyebrow">Project</h3>
                <Link to="/dashboard/projects">
                    <button className="p-1 rounded-md text-gray-400 dark:text-zinc-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 transition-colors duration-150">
                        <ArrowRightIcon className="size-3.5" />
                    </button>
                </Link>
            </div>

            {/* --- PROJECT LIST --- */}
            <div className="space-y-0.5 px-3">
                {projects.map((project) => (
                    <div key={project.id}>
                        {/* Parent Item (Project Name) */}
                        <button 
                            onClick={() => toggleProject(project.id)} 
                            className={`
                                w-full flex items-center justify-between px-3 py-2 rounded-lg transition-colors duration-150 group
                                ${expandedProjects.has(project.id) 
                                    ? 'bg-zinc-200/70 dark:bg-zinc-800 text-zinc-900 dark:text-white' 
                                    : 'text-gray-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800/60 hover:text-zinc-900 dark:hover:text-zinc-200'
                                }
                            `}
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                {/* Project Indicator Dot */}
                                <div className={`size-2 rounded-full flex-shrink-0 transition-colors duration-150 ${expandedProjects.has(project.id) ? 'bg-blue-500' : 'bg-gray-300 dark:bg-zinc-600 group-hover:bg-blue-400'}`} />
                                <span className="truncate text-sm font-medium">{project.name}</span>
                            </div>
                            
                            {/* Chevron Icon */}
                            <ChevronRightIcon 
                                className={`size-3.5 text-gray-400 transition-transform duration-300 ${expandedProjects.has(project.id) ? 'rotate-90 text-gray-600 dark:text-zinc-300' : 'opacity-0 group-hover:opacity-100'}`} 
                            />
                        </button>

                        {/* Child Items (Submenu) */}
                        {expandedProjects.has(project.id) && (
                            <div className="relative ml-4 pl-3 mt-1 space-y-0.5 border-l border-gray-200 dark:border-zinc-800/60">
                                {getProjectSubItems(project.id).map((subItem) => {
                                    
                                    // LOGIC ASLI (TIDAK DIUBAH)
                                    const isActive =
                                        location.pathname.includes('projectsDetail') && // Sedikit penyesuaian agar match partial path
                                        searchParams.get('id') === project.id &&
                                        searchParams.get('tab') === subItem.title.toLowerCase();

                                    return (
                                        <Link 
                                            key={subItem.title} 
                                            to={subItem.url} 
                                            className={`
                                                flex items-center gap-2.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors duration-150
                                                ${isActive 
                                                    ? 'bg-white text-zinc-900 ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:ring-zinc-700' 
                                                    : 'text-gray-500 dark:text-zinc-500 hover:text-gray-900 dark:hover:text-zinc-200 hover:bg-gray-50 dark:hover:bg-zinc-800/50'
                                                }
                                            `} 
                                        >
                                            <subItem.icon className={`size-3.5 ${isActive ? 'text-blue-600 dark:text-blue-400' : 'opacity-70'}`} />
                                            {subItem.title}
                                        </Link>
                                    );
                                })}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default ProjectSidebar;