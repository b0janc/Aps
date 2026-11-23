import { Plus } from 'lucide-react'
import { useState } from 'react'
import { useUser } from '@clerk/clerk-react'

// Components
import StatsGrid from '../components/StatsGrid'
import ProjectOverview from '../components/ProjectOverview'
import RecentActivity from '../components/RecentActivity'
import TasksSummary from '../components/TasksSummary'
import CreateProjectDialog from '../components/CreateProjectDialog'

const greetingFor = (hour) => {
    if (hour < 11) return 'Selamat pagi'
    if (hour < 15) return 'Selamat siang'
    if (hour < 19) return 'Selamat sore'
    return 'Selamat malam'
}

const Dashboard = () => {
    const { user } = useUser()
    const [isDialogOpen, setIsDialogOpen] = useState(false)

    const now = new Date()
    const today = now.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    })

    return (
        <div className="max-w-7xl mx-auto space-y-10">
            {/* --- HEADER --- */}
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-6">
                <div>
                    <p className="eyebrow mb-3">{today}</p>
                    <h1 className="text-3xl sm:text-[40px] leading-[1.05] font-semibold text-zinc-900 dark:text-zinc-50">
                        {greetingFor(now.getHours())},{' '}
                        <span className="text-blue-500">{user?.firstName || 'kamu'}</span>.
                    </h1>
                </div>

                <button
                    onClick={() => setIsDialogOpen(true)}
                    className="flex items-center gap-2 pl-3 pr-4 h-10 bg-zinc-900 text-zinc-50 dark:bg-zinc-100 dark:text-zinc-900 text-sm font-medium rounded-full hover:bg-blue-500 hover:text-white dark:hover:bg-blue-500 dark:hover:text-white transition-colors"
                >
                    <Plus size={16} strokeWidth={2} />
                    Project baru
                </button>
            </header>

            <CreateProjectDialog isDialogOpen={isDialogOpen} setIsDialogOpen={setIsDialogOpen} />

            <StatsGrid />

            <section className="grid grid-cols-1 xl:grid-cols-3 gap-8">
                <div className="xl:col-span-2 space-y-8">
                    <ProjectOverview />
                    <RecentActivity />
                </div>
                <aside className="xl:col-span-1">
                    <div className="xl:sticky xl:top-6">
                        <TasksSummary />
                    </div>
                </aside>
            </section>
        </div>
    )
}

export default Dashboard
