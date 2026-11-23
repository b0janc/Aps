import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { useClerk } from '@clerk/clerk-react'
import {
  FolderOpen,
  LayoutDashboard,
  Settings,
  Users,
  LogOut
} from 'lucide-react'

// Sub-components
import MyTasksSidebar from './MyTasksSidebar'
import ProjectSidebar from './ProjectsSidebar'
import WorkspaceDropdown from './WorkspaceDropdown'

const Sidebar = ({ isSidebarOpen, setIsSidebarOpen }) => {
    const { openUserProfile } = useClerk();
    const sidebarRef = useRef(null);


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
                <div className="fixed inset-0 z-40 bg-zinc-950/50 sm:hidden" />
            )}

            {/* --- SIDEBAR CONTAINER --- */}
            <aside
                ref={sidebarRef}
                className={`
                    fixed sm:static top-0 z-50 h-screen w-[260px] flex-shrink-0
                    bg-zinc-100 dark:bg-zinc-900
                    border-r border-zinc-200 dark:border-zinc-800
                    flex flex-col transition-transform duration-200 ease-out
                    ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full sm:translate-x-0'}
                `}
            >
                {/* 1. Header: Workspace Selector */}
                <div className="h-14 flex items-center px-3 border-b border-zinc-200 dark:border-zinc-800">
                    <WorkspaceDropdown />
                </div>

                {/* 2. Scrollable Content */}
                <div className="flex-1 overflow-y-auto overflow-x-hidden py-6 space-y-6 scrollbar-thin scrollbar-thumb-gray-200 dark:scrollbar-thumb-zinc-800">

                    {/* SECTION: MENU UTAMA */}
                    <div>
                        <div className="px-6 mb-2 flex items-center justify-between group">
                            <h3 className="eyebrow">Menu</h3>
                        </div>
                        <nav className="space-y-0.5 px-3">
                            {menuItems.map((item) => (
                                <NavLink
                                    to={item.href}
                                    key={item.name}
                                    end={item.href === '/dashboard'}
                                    className={({ isActive }) => `
                                        relative group flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium
                                        ${isActive
                                            ? 'bg-white text-zinc-900 shadow-sm ring-1 ring-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:ring-zinc-700 before:absolute before:-left-3 before:top-2 before:bottom-2 before:w-[3px] before:bg-blue-500'
                                            : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800/60 hover:text-zinc-900 dark:hover:text-zinc-100'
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

                {/* 3. Footer: account */}
                <div className="p-3 border-t border-zinc-200 dark:border-zinc-800">
                    <button
                        onClick={openUserProfile}
                        className="w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800/60 hover:text-zinc-900 dark:hover:text-zinc-100"
                    >
                        <Settings size={16} strokeWidth={1.75} />
                        <span className="font-medium">Pengaturan akun</span>
                    </button>
                </div>

            </aside>
        </>
    )
}

export default Sidebar