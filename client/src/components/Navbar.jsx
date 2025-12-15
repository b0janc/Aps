import { SearchIcon, PanelLeft, MoonIcon, SunIcon } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { toggleTheme } from '../features/themeSlice'
import { UserButton } from '@clerk/clerk-react'

const Navbar = ({ setIsSidebarOpen }) => {

    const dispatch = useDispatch();
    const { theme } = useSelector(state => state.theme);

    return (
        // 1. Container: Sticky + Backdrop Blur + Full Width
        <header className="sticky top-0 z-20 w-full bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-gray-200 dark:border-zinc-800">
            <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
                
                {/* --- LEFT SECTION --- */}
                <div className="flex items-center gap-4 flex-1">
                    {/* Mobile Sidebar Trigger */}
                    <button 
                        onClick={() => setIsSidebarOpen((prev) => !prev)} 
                        className="sm:hidden p-2 -ml-2 rounded-lg text-gray-500 hover:bg-gray-100 dark:text-zinc-400 dark:hover:bg-zinc-800 transition-colors"
                    >
                        <PanelLeft size={20} />
                    </button>

                    {/* Modern Search Input */}
                    <div className="hidden sm:flex items-center max-w-md w-full relative group">
                        <SearchIcon className="absolute left-3 text-gray-400 dark:text-zinc-500 size-4 group-focus-within:text-blue-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Cari..."
                            className="
                                w-full pl-10 pr-12 py-2 
                                bg-gray-100 dark:bg-zinc-800 
                                border-none outline-none 
                                rounded-full 
                                text-sm text-gray-900 dark:text-zinc-100 
                                placeholder-gray-500 dark:placeholder-zinc-500
                                focus:ring-2 focus:ring-blue-500/20 focus:bg-white dark:focus:bg-zinc-900
                                transition-all duration-200
                            "
                        />
                        {/* Visual Shortcut Hint (Hiasan Modern) */}
                        <div className="absolute right-3 flex items-center gap-1 pointer-events-none">
                            <span className="text-[10px] font-medium text-gray-400 dark:text-zinc-500 border border-gray-200 dark:border-zinc-700 rounded px-1.5 py-0.5 bg-white dark:bg-zinc-800">
                                /
                            </span>
                        </div>
                    </div>
                </div>

                {/* --- RIGHT SECTION --- */}
                <div className="flex items-center gap-2 sm:gap-4">
                    
                    {/* Search Icon Mobile Only */}
                    <button className="sm:hidden p-2 rounded-full text-gray-500 hover:bg-gray-100 dark:hover:bg-zinc-800 transition">
                        <SearchIcon size={20} />
                    </button>

                    {/* Theme Toggle (Round & Minimalist) */}
                    <button 
                        onClick={() => dispatch(toggleTheme())} 
                        className="p-2 rounded-full text-gray-500 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 transition-all duration-200"
                    >
                        {theme === "light" ? (
                            <MoonIcon size={20} className="stroke-[1.5]" />
                        ) : (
                            <SunIcon size={20} className="stroke-[1.5] text-amber-400" />
                        )}
                    </button>

                    {/* Separator */}
                    <div className="h-6 w-px bg-gray-200 dark:bg-zinc-800 mx-1"></div>

                    {/* User Button */}
                    <UserButton 
                        appearance={{
                            elements: {
                                avatarBox: "w-9 h-9 border border-gray-200 dark:border-zinc-700"
                            }
                        }}
                    />
                </div>
            </div>
        </header>
    )
}

export default Navbar