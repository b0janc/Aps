import { useState } from 'react'
import { Search, PanelLeft, Moon, Sun, X } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { UserButton } from '@clerk/clerk-react'
import { toggleTheme } from '../features/themeSlice'
import GlobalSearch from './GlobalSearch'

const iconBtn = "p-2 rounded-md text-zinc-500 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"

const Navbar = ({ setIsSidebarOpen }) => {
    const dispatch = useDispatch();
    const { theme } = useSelector(state => state.theme);
    const [mobileSearch, setMobileSearch] = useState(false);

    return (
        <header className="sticky top-0 z-40 w-full bg-zinc-50 dark:bg-zinc-950 border-b border-zinc-200 dark:border-zinc-800">
            <div className="flex h-14 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 max-w-[1920px] mx-auto">
                {mobileSearch ? (
                    <div className="flex items-center gap-2 w-full sm:hidden">
                        <GlobalSearch autoFocus onNavigate={() => setMobileSearch(false)} />
                        <button onClick={() => setMobileSearch(false)} className={iconBtn} aria-label="Tutup pencarian"><X size={18} /></button>
                    </div>
                ) : (
                    <>
                        <div className="flex items-center gap-4 flex-1">
                            <button onClick={() => setIsSidebarOpen((prev) => !prev)} className={`sm:hidden -ml-2 ${iconBtn}`} aria-label="Buka menu">
                                <PanelLeft size={20} strokeWidth={1.5} />
                            </button>
                            <div className="hidden sm:block max-w-sm w-full">
                                <GlobalSearch />
                            </div>
                        </div>

                        <div className="flex items-center gap-1 sm:gap-2">
                            <button onClick={() => setMobileSearch(true)} className={`sm:hidden ${iconBtn}`} aria-label="Cari">
                                <Search size={18} strokeWidth={1.75} />
                            </button>
                            <button onClick={() => dispatch(toggleTheme())} aria-label={theme === "light" ? "Mode gelap" : "Mode terang"} className={iconBtn}>
                                {theme === "light" ? <Moon size={18} strokeWidth={1.75} /> : <Sun size={18} strokeWidth={1.75} />}
                            </button>
                            <div className="h-6 w-px bg-zinc-200 dark:bg-zinc-800 mx-2" />
                            <UserButton afterSignOutUrl="/" appearance={{ elements: { avatarBox: "h-8 w-8 rounded-full" } }} />
                        </div>
                    </>
                )}
            </div>
        </header>
    )
}

export default Navbar
