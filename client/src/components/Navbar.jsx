import { Search, PanelLeft, Moon, Sun, Bell } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { toggleTheme } from '../features/themeSlice'
import { UserButton } from '@clerk/clerk-react'

const Navbar = ({ setIsSidebarOpen }) => {

    const dispatch = useDispatch();
    const { theme } = useSelector(state => state.theme);

    return (
        // 1. Container: Sticky + Glassmorphism Effect + Subtle Border
        <header className="sticky top-0 z-40 w-full bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-gray-200/60 dark:border-zinc-800/60 transition-colors duration-300">
            <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8 max-w-[1920px] mx-auto">
                
                {/* --- LEFT SECTION: Sidebar Trigger & Search --- */}
                <div className="flex items-center gap-4 flex-1">
                    {/* Mobile Sidebar Trigger */}
                    <button 
                        onClick={() => setIsSidebarOpen((prev) => !prev)} 
                        className="sm:hidden p-2 -ml-2 rounded-md text-gray-500 hover:bg-gray-100 hover:text-gray-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-200 transition-colors"
                    >
                        <PanelLeft size={20} strokeWidth={1.5} />
                    </button>

                    {/* Elegant Search Input */}
                    <div className="hidden sm:flex items-center max-w-sm w-full relative group">
                        <div className="absolute left-3 text-gray-400 dark:text-zinc-500 pointer-events-none group-focus-within:text-blue-500 transition-colors">
                            <Search size={16} strokeWidth={1.5} />
                        </div>
                        <input
                            type="text"
                            placeholder="Cari sesuatu..."
                            className="
                                w-full h-10 pl-10 pr-12
                                bg-gray-100/50 dark:bg-zinc-900/50 
                                border border-transparent 
                                focus:bg-white dark:focus:bg-zinc-950
                                focus:border-blue-500/30 dark:focus:border-blue-500/30
                                outline-none 
                                rounded-xl 
                                text-sm text-gray-700 dark:text-zinc-200 
                                placeholder-gray-400 dark:placeholder-zinc-500
                                focus:ring-4 focus:ring-blue-500/10
                                transition-all duration-200 ease-in-out
                            "
                        />
                        {/* Visual Keyboard Shortcut Hint */}
                        <div className="absolute right-3 hidden lg:flex items-center pointer-events-none">
                            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-bold text-gray-400 dark:text-zinc-500 bg-white dark:bg-zinc-800 border border-gray-200 dark:border-zinc-700 rounded shadow-sm">
                                ⌘K
                            </kbd>
                        </div>
                    </div>
                </div>

                {/* --- RIGHT SECTION: Actions & Profile --- */}
                <div className="flex items-center gap-1 sm:gap-2">
                    
                    {/* Mobile Search Icon */}
                    <button className="sm:hidden p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors">
                        <Search size={20} strokeWidth={1.5} />
                    </button>

                    {/* Theme Toggle */}
                    <button 
                        onClick={() => dispatch(toggleTheme())} 
                        className="p-2 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 transition-all duration-200 focus:outline-none"
                    >
                        {theme === "light" ? (
                            <Moon size={20} strokeWidth={1.5} className="transition-transform duration-500 hover:-rotate-12" />
                        ) : (
                            <Sun size={20} strokeWidth={1.5} className="transition-transform duration-500 hover:rotate-90 text-amber-400" />
                        )}
                    </button>


                    {/* Vertical Separator */}
                    <div className="h-8 w-px bg-gray-200 dark:bg-zinc-800 mx-2"></div>

                    {/* User Profile */}
                    <div className="flex items-center pl-1">
                        <UserButton 
                            afterSignOutUrl="/"
                            appearance={{
                                elements: {
                                    avatarBox: "h-9 w-9 rounded-full ring-2 ring-transparent hover:ring-blue-100 dark:hover:ring-zinc-700 transition-all"
                                }
                            }}
                        />
                    </div>
                </div>
            </div>
        </header>
    )
}

export default Navbar