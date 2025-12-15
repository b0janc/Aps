import { useEffect, useRef } from 'react'
import { NavLink } from 'react-router-dom'
import { useClerk } from '@clerk/clerk-react'
import { 
  FolderOpenIcon, 
  LayoutDashboardIcon, 
  SettingsIcon, 
  UsersIcon, 
  LogOut 
} from 'lucide-react'

// Sub-components
import MyTasksSidebar from './MyTasksSidebar'
import ProjectSidebar from './ProjectsSidebar'
import WorkspaceDropdown from './WorkspaceDropdown'

const Sidebar = ({ isSidebarOpen, setIsSidebarOpen }) => {
    const { openUserProfile, signOut } = useClerk();
    const sidebarRef = useRef(null);

    const menuItems = [
        { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboardIcon },
        { name: 'Projects', href: '/dashboard/projects', icon: FolderOpenIcon }, // Ubah href sesuai route anak di App.jsx
        { name: 'Tim', href: '/dashboard/team', icon: UsersIcon },
    ]

    // Handle klik di luar sidebar untuk menutup (Mobile)
    useEffect(() => {
        function handleClickOutside(event) {
            if (sidebarRef.current && !sidebarRef.current.contains(event.target)) {
                // Hanya tutup jika layar kecil (mobile)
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
            {/* --- MOBILE BACKDROP (Overlay Gelap) --- */}
            {isSidebarOpen && (
                <div className="fixed inset-0 z-20 bg-black/50 backdrop-blur-sm sm:hidden transition-opacity" />
            )}

            {/* --- SIDEBAR CONTAINER --- */}
            <aside 
                ref={sidebarRef} 
                className={`
                    fixed sm:static top-0 z-30 h-screen w-64 bg-white dark:bg-zinc-950 border-r border-gray-200 dark:border-zinc-800 
                    flex flex-col transition-transform duration-300 ease-in-out
                    ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full sm:translate-x-0'}
                `}
            >
                {/* 1. Header: Workspace Dropdown */}
                <div className="h-16 flex items-center px-4 border-b border-gray-200 dark:border-zinc-800">
                    <WorkspaceDropdown />
                </div>

                {/* 2. Scrollable Content */}
                <div className="flex-1 overflow-y-auto no-scrollbar py-4">
                    
                    {/* SECTION: MENU UTAMA */}
                    <div className="px-3 mb-6">
                        <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                            Menu Utama
                        </p>
                        <nav className="space-y-1">
                            {menuItems.map((item) => (
                                <NavLink 
                                    to={item.href} 
                                    key={item.name} 
                                    end={item.href === '/dashboard'} // Agar dashboard tidak aktif terus
                                    className={({ isActive }) => `
                                        flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200
                                        ${isActive 
                                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-300' 
                                            : 'text-gray-600 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 hover:text-gray-900 dark:hover:text-white'
                                        }
                                    `}
                                >
                                    <item.icon size={18} className="opacity-80" />
                                    <span>{item.name}</span>
                                </NavLink>
                            ))}
                        </nav>
                    </div>

                    <div className="my-2 border-t border-gray-100 dark:border-zinc-800/50 mx-4"></div>

                    {/* SECTION: TUGAS SAYA (Component External) */}
                    <div className="px-3 mb-2">
                         {/* Pastikan MyTasksSidebar punya styling padding yang sesuai atau bungkus div */}
                        <MyTasksSidebar />
                    </div>

                    {/* SECTION: PROJECTS (Component External) */}
                    <div className="px-3">
                        <ProjectSidebar />
                    </div>

                </div>

                {/* 3. Footer: User & Settings */}
                <div className="p-3 border-t border-gray-200 dark:border-zinc-800 bg-gray-50/50 dark:bg-zinc-900/50">
                    <button 
                        onClick={openUserProfile} 
                        className="w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-gray-600 dark:text-zinc-400 hover:bg-white dark:hover:bg-zinc-800 hover:text-gray-900 dark:hover:text-white rounded-lg transition-all shadow-sm border border-transparent hover:border-gray-200 dark:hover:border-zinc-700"
                    >
                        <SettingsIcon size={18} />
                        <span>Pengaturan Akun</span>
                    </button>
                    {/* Opsional: Tombol Logout jika diperlukan */}
                    {/* <button onClick={() => signOut()} className="...">
                        <LogOut size={18} /> Logout
                    </button> 
                    */}
                </div>

            </aside>
        </>
    )
}

export default Sidebar