import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
// Saya tambah icon Filter & SlidersHorizontal untuk mempercantik UI dropdown
import { Plus, Search, FolderOpen, Filter, SlidersHorizontal, ArrowUpRight } from "lucide-react";
import ProjectCard from "../components/ProjectCard";
import CreateProjectDialog from "../components/CreateProjectDialog";

export default function Projects() {
    
    const projects = useSelector(
        (state) => state?.workspace?.currentWorkspace?.projects || []
    );

    const [filteredProjects, setFilteredProjects] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [filters, setFilters] = useState({
        status: "ALL",
        priority: "ALL",
    });

    const filterProjects = () => {
        let filtered = projects;

        if (searchTerm) {
            filtered = filtered.filter(
                (project) =>
                    project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    project.description?.toLowerCase().includes(searchTerm.toLowerCase())
            );
        }

        if (filters.status !== "ALL") {
            filtered = filtered.filter((project) => project.status === filters.status);
        }

        if (filters.priority !== "ALL") {
            filtered = filtered.filter(
                (project) => project.priority === filters.priority
            );
        }

        setFilteredProjects(filtered);
    };

    useEffect(() => {
        filterProjects();
    }, [projects, searchTerm, filters]);

    return (
        <div className="min-h-screen bg-gray-50/50 dark:bg-black/5 p-4 md:p-8">
            <div className="max-w-7xl mx-auto space-y-8">
                
                {/* --- HEADER SECTION --- */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-gray-200 dark:border-zinc-800 pb-6">
                    <div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-zinc-100 tracking-tight mb-1"> 
                            Daftar Project 
                        </h1>
                        <p className="text-gray-500 dark:text-zinc-400 text-sm"> 
                            Kelola, pantau, dan atur semua proyek tim Anda di sini.
                        </p>
                    </div>
                    
                    <button 
                        onClick={() => setIsDialogOpen(true)} 
                        className="group flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5"
                    >
                        <Plus className="size-4 group-hover:rotate-90 transition-transform" strokeWidth={2} /> 
                        Project Baru
                    </button>
                    
                    <CreateProjectDialog isDialogOpen={isDialogOpen} setIsDialogOpen={setIsDialogOpen} />
                </div>

                {/* --- FILTERS & SEARCH BAR --- */}
                <div className="flex flex-col md:flex-row gap-4 justify-between">
                    
                    {/* Search Input */}
                    <div className="relative w-full md:max-w-md group">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 bg-gray-100 dark:bg-zinc-800 p-1.5 rounded-lg text-gray-400 group-focus-within:text-blue-500 transition-colors">
                             <Search className="size-4" strokeWidth={1.5} />
                        </div>
                        <input 
                            onChange={(e) => setSearchTerm(e.target.value)} 
                            value={searchTerm} 
                            className="
                                w-full pl-12 pr-4 py-3 
                                bg-white dark:bg-zinc-900 
                                border border-gray-200 dark:border-zinc-800 
                                rounded-xl 
                                text-sm text-gray-900 dark:text-white 
                                placeholder-gray-400 
                                focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 
                                shadow-sm transition-all
                            " 
                            placeholder="Cari nama project..." 
                        />
                    </div>

                    {/* Dropdowns */}
                    <div className="flex flex-col sm:flex-row gap-3">
                        
                        {/* Status Filter */}
                        <div className="relative">
                            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-500 pointer-events-none" strokeWidth={1.5} />
                            <select 
                                value={filters.status} 
                                onChange={(e) => setFilters({ ...filters, status: e.target.value })} 
                                className="
                                    w-full sm:w-auto pl-10 pr-8 py-3 
                                    bg-white dark:bg-zinc-900 
                                    border border-gray-200 dark:border-zinc-800 
                                    rounded-xl 
                                    text-gray-700 dark:text-zinc-300 text-sm font-medium
                                    focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
                                    shadow-sm cursor-pointer appearance-none
                                "
                            >
                                <option value="ALL">Semua Status</option>
                                <option value="ACTIVE">Aktif</option>
                                <option value="PLANNING">Perencanaan</option>
                                <option value="COMPLETED">Selesai</option>
                                <option value="ON_HOLD">Ditunda</option>
                                <option value="CANCELLED">Dibatalkan</option>
                            </select>
                        </div>

                        {/* Priority Filter */}
                        <div className="relative">
                            <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-500 pointer-events-none" strokeWidth={1.5} />
                            <select 
                                value={filters.priority} 
                                onChange={(e) => setFilters({ ...filters, priority: e.target.value })} 
                                className="
                                    w-full sm:w-auto pl-10 pr-8 py-3 
                                    bg-white dark:bg-zinc-900 
                                    border border-gray-200 dark:border-zinc-800 
                                    rounded-xl 
                                    text-gray-700 dark:text-zinc-300 text-sm font-medium
                                    focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500
                                    shadow-sm cursor-pointer appearance-none
                                "
                            >
                                <option value="ALL">Semua Prioritas</option>
                                <option value="HIGH">Tinggi</option>
                                <option value="MEDIUM">Sedang</option>
                                <option value="LOW">Rendah</option>
                            </select>
                        </div>
                    </div>
                </div>

                {/* --- CONTENT GRID --- */}
                <div className="min-h-[400px]">
                    {filteredProjects.length === 0 ? (
                        // Empty State
                        <div className="flex flex-col items-center justify-center text-center py-20 px-4 bg-white dark:bg-zinc-900/50 border border-dashed border-gray-300 dark:border-zinc-800 rounded-2xl">
                            <div className="w-20 h-20 bg-blue-50 dark:bg-blue-900/10 rounded-full flex items-center justify-center mb-4">
                                <FolderOpen className="w-10 h-10 text-blue-500/80 dark:text-blue-400/80" strokeWidth={1.5} />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                                Tidak ada project ditemukan
                            </h3>
                            <p className="text-gray-500 dark:text-zinc-400 max-w-sm mb-6 text-sm">
                                {searchTerm 
                                    ? `Tidak ada hasil pencarian untuk "${searchTerm}". Coba kata kunci lain.` 
                                    : "Mulai kolaborasi dengan tim Anda dengan membuat project baru sekarang."
                                }
                            </p>
                            <button 
                                onClick={() => setIsDialogOpen(true)} 
                                className="flex items-center gap-2 bg-white dark:bg-zinc-800 text-gray-700 dark:text-zinc-200 border border-gray-200 dark:border-zinc-700 px-5 py-2.5 rounded-xl text-sm font-medium hover:bg-gray-50 dark:hover:bg-zinc-700 transition shadow-sm"
                            >
                                <Plus className="size-4" strokeWidth={1.5} />
                                Buat Project Baru
                            </button>
                        </div>
                    ) : (
                        // Projects Grid
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {filteredProjects.map((project) => (
                                <ProjectCard key={project.id} project={project} />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}