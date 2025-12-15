import { Plus, Calendar } from 'lucide-react'
import { useState } from 'react'
import { useUser } from '@clerk/clerk-react'

// Components
import StatsGrid from '../components/StatsGrid'
import ProjectOverview from '../components/ProjectOverview'
import RecentActivity from '../components/RecentActivity'
import TasksSummary from '../components/TasksSummary'
import CreateProjectDialog from '../components/CreateProjectDialog'

const Dashboard = () => {
    const { user } = useUser()
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    // Mendapatkan tanggal hari ini (Format Indonesia)
    const today = new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });

    return (
        // Container Utama dengan Background halus agar konten menonjol
        <div className="min-h-screen bg-gray-50/50 dark:bg-black/5 p-4 md:p-8">
            <div className='max-w-7xl mx-auto space-y-8'>
                
                {/* --- HEADER SECTION --- */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 border-b border-gray-200 dark:border-zinc-800 pb-6">
                    <div>
                        <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-zinc-400 mb-1">
                            <Calendar size={14} />
                            <span>{today}</span>
                        </div>
                        <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-zinc-100 tracking-tight">
                            Halo, {user?.firstName || 'User'}! 👋
                        </h1>
                        <p className="text-gray-500 dark:text-zinc-400 mt-1">
                            Berikut ringkasan aktivitas proyek Anda hari ini.
                        </p>
                    </div>

                    <button 
                        onClick={() => setIsDialogOpen(true)} 
                        className="group flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-xl shadow-lg shadow-blue-600/20 transition-all hover:-translate-y-0.5"
                    >
                        <div className="bg-white/20 rounded p-0.5 group-hover:rotate-90 transition-transform">
                             <Plus size={16} /> 
                        </div>
                        Buat Project Baru
                    </button>
                </div>

                {/* --- DIALOG MODAL --- */}
                <CreateProjectDialog isDialogOpen={isDialogOpen} setIsDialogOpen={setIsDialogOpen} />

                {/* --- STATS GRID --- */}
                <section>
                    <StatsGrid />
                </section>

                {/* --- MAIN CONTENT GRID --- */}
                <section className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                    
                    {/* Kolom Kiri (Lebih Lebar) */}
                    <div className="xl:col-span-2 space-y-8">
                        {/* Project Overview (Chart/Graph) */}
                        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                            <div className="p-6">
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Overview Proyek</h3>
                                <ProjectOverview />
                            </div>
                        </div>

                        {/* Recent Activity */}
                        <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                            <div className="p-6 border-b border-gray-100 dark:border-zinc-800/50">
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white">Aktivitas Terbaru</h3>
                            </div>
                            <RecentActivity />
                        </div>
                    </div>

                    {/* Kolom Kanan (Sidebar Dashboard) */}
                    <div className="xl:col-span-1">
                         <div className="bg-white dark:bg-zinc-900 rounded-2xl border border-gray-200 dark:border-zinc-800 shadow-sm overflow-hidden sticky top-24">
                            <div className="p-6 border-b border-gray-100 dark:border-zinc-800/50">
                                <h3 className="font-bold text-lg text-gray-900 dark:text-white">Ringkasan Tugas</h3>
                            </div>
                            <div className="p-2">
                                <TasksSummary />
                            </div>
                        </div>
                    </div>

                </section>
            </div>
        </div>
    )
}

export default Dashboard