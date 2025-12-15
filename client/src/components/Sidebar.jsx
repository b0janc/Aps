import { useEffect, useRef } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { useClerk } from '@clerk/clerk-react'
import { 
  FolderOpen, 
  LayoutDashboard, 
  Settings, 
  Users, 
  LogOut,
  Sparkles
} from 'lucide-react'

// Sub-components
import MyTasksSidebar from './MyTasksSidebar'
import ProjectSidebar from './ProjectsSidebar'
import WorkspaceDropdown from './WorkspaceDropdown'

const Sidebar = ({ isSidebarOpen, setIsSidebarOpen }) => {
    const { openUserProfile } = useClerk();
    const sidebarRef = useRef(null);
    const location = useLocation();

    const menuItems = [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
        { name: 'Projects', href: '/dashboard/projects', icon: FolderOpen },
        { name: 'Tim & Anggota', href: '/dashboard/team', icon: Users },
    ]

    // Handle klik di luar sidebar (Mobile)
    useEffect(() => {
        function handleClickOutside(event) {
            if (sidebarRef.current && !sidebarRef.current.contains(event.target)) {
                if (window.innerWidth < 640) {
                    setIsSidebarOpen(false);
                }
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [setIsSidebarOpen]);

    return (
        <>
            {/* --- MOBILE OVERLAY --- */}
            {isSidebarOpen && (
                <div className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px] sm:hidden transition-opacity duration-300" />
            )}

            {/* --- SIDEBAR CONTAINER --- */}
            <aside 
                ref={sidebarRef} 
                className={`
                    fixed sm:static top-0 z-50 h-screen w-[260px] flex-shrink-0
                    bg-white dark:bg-zinc-950 
                    border-r border-gray-200 dark:border-zinc-800 
                    flex flex-col transition-transform duration-300 cubic-bezier(0.4, 0, 0.2, 1)
                    ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full sm:translate-x-0'}
                `}
            >
                {/* 1. Header: Workspace Selector */}
                <div className="h-16 flex items-center px-4 border-b border-gray-100 dark:border-zinc-900">
                    <WorkspaceDropdown />
                </div>

                {/* 2. Scrollable Content */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden py-6 space-y-6 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-zinc-800">
                    
                    {/* SECTION: MENU UTAMA */}
                    <div>
                        <div className="px-6 mb-2 flex items-center justify-between group">
                            <h3 className="text-[11px] font-bold text-gray-400 dark:text-zinc-500 uppercase tracking-widest group-hover:text-gray-600 dark:group-hover:text-zinc-300 transition-colors">
                                Menu Utama
                            </h3>
                        </div>
                        <nav className="space-y-0.5 px-3">
                            {menuItems.map((item) => (
                                <NavLink 
                                    to={item.href} 
                                    key={item.name} 
                                    end={item.href === '/dashboard'} 
                                    className={({ isActive }) => `
                                        group flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                                        ${isActive 
                                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400' 
                                            : 'text-gray-600 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-zinc-800/50 hover:text-gray-900 dark:hover:text-zinc-100'
                                        }
                                    `}
                                >
                                    <item.icon 
                                        size={18} 
                                        strokeWidth={1.5} 
                                        className="transition-colors group-hover:text-current opacity-80 group-hover:opacity-100" 
                                    />
                                    <span>{item.name}</span>
                                </NavLink>
                            ))}
                        </nav>
                    </div>

                    {/* SECTION: TUGAS SAYA (Component) */}
                    {/* Hapus padding wrapper karena di dalam component sudah ada padding */}
                    <MyTasksSidebar />

                    {/* SECTION: PROJECTS (Component) */}
                    {/* Component ProjectSidebar sudah punya styling header sendiri */}
                    <ProjectSidebar />

                </div>

                {/* 3. Footer: User & Settings */}
                <div className="p-4 border-t border-gray-100 dark:border-zinc-900 bg-white dark:bg-zinc-950">
                    {/* Tombol Settings yang lebih elegan */}
                    <button 
                        onClick={openUserProfile} 
                        className="w-full group flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 dark:text-zinc-400 hover:bg-gray-50 dark:hover:bg-zinc-900 hover:text-gray-900 dark:hover:text-white transition-all duration-200"
                    >
                        <div className="p-1.5 rounded-md bg-gray-100 dark:bg-zinc-800 group-hover:bg-white dark:group-hover:bg-zinc-700 transition-colors border border-gray-200 dark:border-zinc-700">
                            <Settings size={16} strokeWidth={1.5} />
                        </div>
                        <div className="flex flex-col items-start text-xs">
                            <span className="font-semibold">Pengaturan Akun</span>
                            <span className="text-[10px] text-gray-400 dark:text-zinc-500 font-normal">Kelola profil & preferensi</span>
                        </div>
                    </button>
                    
                    {/* Opsional: AI / Upgrade Prompt */}
                    <div className="mt-3 px-1">
                        <div className="flex items-center gap-2 p-2 rounded-lg bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 border border-blue-100 dark:border-blue-900/20">
                            <Sparkles size={14} className="text-blue-500" strokeWidth={1.5} />
                            <span className="text-[10px] font-medium text-blue-600 dark:text-blue-400">Pro Plan Active</span>
                        </div>
                    </div>
                </div>

            </aside>
        </>
    )
}

export default Sidebar