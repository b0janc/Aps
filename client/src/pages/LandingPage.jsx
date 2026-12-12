import { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { ArrowRight, Menu, X, Check } from 'lucide-react';

const focusRing =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2';

const primaryButton = `inline-flex items-center gap-2 rounded-md bg-brand px-4 py-2.5 text-sm font-medium text-white transition-colors duration-150 hover:bg-brand-dark motion-reduce:transition-none ${focusRing}`;

const quietLink = `inline-flex items-center rounded-sm text-sm font-medium text-ink transition-colors duration-150 hover:text-brand motion-reduce:transition-none ${focusRing}`;

const navLink = `rounded-sm text-sm text-muted transition-colors duration-150 hover:text-ink motion-reduce:transition-none ${focusRing}`;

const features = [
  {
    title: 'Papan kanban',
    desc: 'Kolom kustom, drag-and-drop, dan batas WIP. Alur kerja mengikuti tim, bukan sebaliknya.',
  },
  {
    title: 'Tugas terstruktur',
    desc: 'Sub-tugas, tenggat, prioritas, dan lampiran. Konteks tugas tetap di satu tempat.',
  },
  {
    title: 'Laporan progres',
    desc: 'Velocity mingguan, tugas terlewat, dan beban per anggota yang bisa ditindaklanjuti.',
  },
];

const steps = [
  {
    n: '01',
    title: 'Buat workspace',
    desc: 'Daftar dengan email atau akun Google.',
  },
  {
    n: '02',
    title: 'Undang tim',
    desc: 'Bagikan link undangan. Anggota langsung bisa bergabung.',
  },
  {
    n: '03',
    title: 'Pindahkan backlog',
    desc: 'Import dari Trello atau CSV, atau buat tugas satu per satu.',
  },
];

const sampleTasks = [
  { title: 'Setup CI/CD pipeline', tag: 'devops', date: '8 Okt', done: true },
  { title: 'User testing Q3', tag: 'riset', date: '5 Okt', done: true },
  { title: 'Redesign onboarding flow', tag: 'design', date: '12 Okt' },
  { title: 'API rate limiting', tag: 'backend', date: '14 Okt', active: true },
  { title: 'Notifikasi email', tag: 'feature', date: '18 Okt' },
];

function Mark({ className = 'h-6 w-6' }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`${className} shrink-0 text-brand`}>
      <rect x="3" y="4" width="18" height="3" rx="1.5" fill="currentColor" />
      <rect x="3" y="10.5" width="12" height="3" rx="1.5" fill="currentColor" opacity="0.55" />
      <rect x="3" y="17" width="7" height="3" rx="1.5" fill="currentColor" opacity="0.35" />
    </svg>
  );
}

function TaskPreview() {
  return (
    <figure data-sample="true" className="w-full">
      <div className="overflow-hidden rounded-2xl border border-line glass-strong">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <div className="flex items-center gap-2.5">
            <Mark className="h-5 w-5" />
            <span className="text-sm font-semibold text-ink">Q4 Design Sprint</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden="true" />
            <span className="text-xs text-muted">aktif</span>
          </div>
        </div>

        <div className="flex items-center gap-4 border-b border-line px-5 py-4">
          <span className="text-xs text-muted">Progres</span>
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <div className="h-full rounded-full bg-brand transition-all duration-700 ease-[cubic-bezier(0.34,1.56,0.64,1)]" style={{ width: '72%' }} />
          </div>
          <span className="text-xs font-semibold text-ink">72%</span>
        </div>

        <ul>
          {sampleTasks.map((task) => (
            <li
              key={task.title}
              className={`flex items-center gap-3 border-b border-line px-5 py-3 last:border-0 ${
                task.active ? 'bg-surface' : ''
              }`}
            >
              <span
                className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-sm border ${
                  task.done ? 'border-brand bg-brand text-white' : 'border-line bg-white'
                }`}
                aria-hidden="true"
              >
                {task.done && <Check size={10} strokeWidth={3} />}
              </span>
              <span className={`flex-1 truncate text-sm ${task.done ? 'text-muted line-through' : 'text-ink'}`}>
                {task.title}
                {task.done && <span className="sr-only"> (selesai)</span>}
              </span>
              <span className="hidden text-xs text-muted sm:block">{task.tag}</span>
              <span className="hidden w-11 text-right text-xs text-muted sm:block">{task.date}</span>
            </li>
          ))}
        </ul>
      </div>
      <figcaption className="mt-3 text-xs text-muted">
        Contoh tampilan workspace. Data ilustrasi, bukan data pelanggan.
      </figcaption>
    </figure>
  );
}

const LandingPage = () => {
  const { isSignedIn, isLoaded } = useUser();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  if (!isLoaded) return null;
  if (isSignedIn) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-white text-ink antialiased selection:bg-brand selection:text-white">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link to="/" className={`inline-flex items-center gap-2.5 rounded-sm ${focusRing}`} aria-label="OnTask, beranda">
            <Mark />
            <span className="font-display text-[15px] font-bold tracking-tight text-ink">OnTask</span>
          </Link>

          <nav aria-label="Navigasi utama" className="hidden items-center gap-8 md:flex">
            <a href="#fitur" className={navLink}>Fitur</a>
            <a href="#cara" className={navLink}>Cara kerja</a>
            <Link to="/sign-in" className={navLink}>Masuk</Link>
          </nav>

          <Link to="/sign-up" className={`hidden rounded-md bg-brand px-3.5 py-2 text-sm font-medium text-white transition-colors duration-150 hover:bg-brand-dark motion-reduce:transition-none md:inline-flex ${focusRing}`}>
            Buat workspace
          </Link>

          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-expanded={menuOpen}
            aria-controls="menu-seluler"
            aria-label={menuOpen ? 'Tutup menu' : 'Buka menu'}
            className={`rounded-md p-1.5 text-ink md:hidden ${focusRing}`}
          >
            {menuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>

        {menuOpen && (
          <nav id="menu-seluler" aria-label="Navigasi seluler" className="border-t border-line bg-white md:hidden">
            <div className="mx-auto flex max-w-6xl flex-col px-6 py-3">
              <a href="#fitur" onClick={() => setMenuOpen(false)} className={`py-2.5 text-sm text-muted ${focusRing}`}>Fitur</a>
              <a href="#cara" onClick={() => setMenuOpen(false)} className={`py-2.5 text-sm text-muted ${focusRing}`}>Cara kerja</a>
              <Link to="/sign-in" onClick={() => setMenuOpen(false)} className={`py-2.5 text-sm text-muted ${focusRing}`}>Masuk</Link>
              <Link to="/sign-up" onClick={() => setMenuOpen(false)} className={`mt-2 inline-flex justify-center rounded-md bg-brand px-4 py-2.5 text-sm font-medium text-white ${focusRing}`}>
                Buat workspace
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main id="utama">
        <section className="border-b border-line px-6 pb-16 pt-32 sm:pt-40 lg:pb-24">
          <div className="mx-auto grid max-w-6xl items-center gap-14 lg:grid-cols-[1.15fr_0.85fr] lg:gap-16">
            <div>
              <p className="text-sm font-medium text-muted">Manajemen proyek untuk tim kecil</p>
              <h1 className="mt-5 font-display text-[2.75rem] font-bold leading-[1.05] tracking-tight text-ink sm:text-5xl lg:text-[3.5rem]">
                Proyek tim.<br />
                <span className="text-muted">Tanpa spreadsheet.</span>
              </h1>
              <p className="mt-6 max-w-[52ch] text-base leading-relaxed text-muted sm:text-lg">
                OnTask menyatukan papan kanban, penugasan, dan laporan progres dalam satu workspace.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                <Link to="/sign-up" className={primaryButton}>
                  Buat workspace gratis
                  <ArrowRight size={15} aria-hidden="true" />
                </Link>
                <a href="#fitur" className={quietLink}>Lihat fitur</a>
              </div>
            </div>

            <TaskPreview />
          </div>

          <div className="mx-auto mt-14 flex max-w-6xl flex-wrap gap-x-8 gap-y-2 border-t border-line pt-6 text-sm text-muted">
            <span>Tanpa kartu kredit</span>
            <span>Data milik Anda</span>
            <span>Gratis untuk 10 anggota</span>
          </div>
        </section>

        <section id="fitur" className="scroll-mt-20 px-6 py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div>
              <h2 className="font-display text-3xl font-bold leading-tight tracking-tight text-ink sm:text-4xl">
                Tiga hal inti.<br />
                Tidak lebih.
              </h2>
              <p className="mt-5 max-w-[42ch] leading-relaxed text-muted">
                Kami membangun OnTask untuk menyelesaikan masalah nyata, bukan menambah fitur yang tidak dipakai.
              </p>
            </div>

            <ul className="divide-y divide-line border-t border-line">
              {features.map((feature, index) => (
                <li key={feature.title} className="grid gap-3 py-7 sm:grid-cols-[3rem_1fr] sm:gap-4">
                  <span className="text-sm font-medium text-brand">{String(index + 1).padStart(2, '0')}</span>
                  <div>
                    <h3 className="font-display text-lg font-semibold text-ink">{feature.title}</h3>
                    <p className="mt-2 max-w-prose leading-relaxed text-muted">{feature.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="cara" className="scroll-mt-20 border-y border-line bg-surface px-6 py-14 sm:py-20">
          <div className="mx-auto max-w-6xl">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Mulai sprint pertama Anda
              </h2>
              <p className="max-w-[42ch] leading-relaxed text-muted">
                Buat workspace, undang tim, lalu pindahkan backlog ke papan.
              </p>
            </div>

            <ol className="mt-12 grid gap-8 sm:grid-cols-3 sm:gap-10">
              {steps.map((step) => (
                <li key={step.n} className="border-t border-line pt-4">
                  <span className="text-sm font-medium text-brand">{step.n}</span>
                  <h3 className="mt-3 font-display text-base font-semibold text-ink">{step.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted">{step.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="px-6 py-16 sm:py-24">
          <div className="mx-auto grid max-w-6xl items-end gap-8 border-b border-line pb-16 sm:grid-cols-[1.2fr_0.8fr] sm:pb-20">
            <div>
              <h2 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
                Coba OnTask untuk tim Anda.
              </h2>
              <p className="mt-4 max-w-[48ch] leading-relaxed text-muted">
                Gratis untuk 10 anggota. Tanpa kartu kredit.
              </p>
            </div>
            <div className="sm:justify-self-end">
              <Link to="/sign-up" className={primaryButton}>
                Buat workspace gratis
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="px-6 py-10">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <Link to="/" className={`inline-flex items-center gap-2 rounded-sm ${focusRing}`} aria-label="OnTask, beranda">
            <Mark className="h-5 w-5" />
            <span className="font-display text-sm font-bold text-ink">OnTask</span>
          </Link>
          <nav aria-label="Tautan footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            <a href="#fitur" className={navLink}>Fitur</a>
            <a href="#cara" className={navLink}>Cara kerja</a>
            <Link to="/sign-in" className={navLink}>Masuk</Link>
            <Link to="/sign-up" className={navLink}>Daftar</Link>
          </nav>
          <p className="text-xs text-muted">© 2026 OnTask</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
