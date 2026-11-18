import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { motion } from 'framer-motion';
import { ArrowRight, Menu, X, Columns3, ListChecks, ChartLine } from 'lucide-react';

const EASE = [0.16, 1, 0.3, 1];

const fadeUp = {
  hidden: { opacity: 0, y: 12 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, delay: i * 0.06, ease: EASE },
  }),
};

const LandingPage = () => {
  const { isSignedIn, isLoaded } = useUser();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!isLoaded) return null;
  if (isSignedIn) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-white text-slate-900 antialiased selection:bg-slate-900 selection:text-white">
      {/* ───────────── NAVBAR ───────────── */}
      <header
        className={`fixed top-0 inset-x-0 z-50 transition-all duration-200 ${
          scrolled || menuOpen
            ? 'bg-white/80 backdrop-blur-md border-b border-slate-200/70'
            : 'bg-transparent border-b border-transparent'
        }`}
      >
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-slate-900 rounded-md flex items-center justify-center text-white text-sm font-semibold">
              O
            </div>
            <span className="text-[15px] font-semibold tracking-tight">OnTask</span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <a href="#fitur" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
              Fitur
            </a>
            <a href="#cara" className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
              Cara kerja
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-4">
            <Link
              to="/sign-in"
              className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
            >
              Masuk
            </Link>
            <Link
              to="/sign-up"
              className="text-sm font-medium px-3.5 py-1.5 bg-slate-900 text-white rounded-md hover:bg-slate-800 transition-colors"
            >
              Coba gratis
            </Link>
          </div>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="md:hidden p-1.5 -mr-1.5 text-slate-700"
            aria-label="Menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white">
            <div className="px-6 py-4 flex flex-col gap-1">
              <a href="#fitur" className="py-2 text-sm text-slate-600">Fitur</a>
              <a href="#cara" className="py-2 text-sm text-slate-600">Cara kerja</a>
              <Link to="/sign-in" className="py-2 text-sm text-slate-600">Masuk</Link>
              <Link
                to="/sign-up"
                className="mt-2 text-center py-2.5 bg-slate-900 text-white rounded-md text-sm font-medium"
              >
                Coba gratis
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ───────────── HERO ───────────── */}
      <section className="pt-32 md:pt-40 pb-20 md:pb-28 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="max-w-3xl">
            <motion.p
              initial="hidden" animate="visible" variants={fadeUp} custom={0}
              className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-6"
            >
              Manajemen proyek untuk tim kecil
            </motion.p>

            <motion.h1
              initial="hidden" animate="visible" variants={fadeUp} custom={1}
              className="text-[44px] md:text-6xl lg:text-7xl font-semibold tracking-[-0.02em] leading-[1.02] mb-6"
            >
              Proyek tim.<br />
              <span className="text-slate-400">Tanpa spreadsheet.</span>
            </motion.h1>

            <motion.p
              initial="hidden" animate="visible" variants={fadeUp} custom={2}
              className="text-lg text-slate-600 leading-relaxed mb-9 max-w-lg"
            >
              OnTask menggabungkan papan kanban, penugasan, dan laporan progres dalam
              satu workspace. Gratis untuk tim hingga 10 orang.
            </motion.p>

            <motion.div
              initial="hidden" animate="visible" variants={fadeUp} custom={3}
              className="flex flex-wrap items-center gap-6"
            >
              <Link
                to="/sign-up"
                className="group inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-md text-sm font-medium hover:bg-slate-800 transition-colors"
              >
                Coba gratis
                <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <a
                href="#fitur"
                className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
              >
                Lihat fitur →
              </a>
            </motion.div>
          </div>

          {/* Task panel minimalis (pengganti kanban "Sprint 12") */}
          

          {/* Trust strip */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            className="mt-12 pt-8 border-t border-slate-100 flex flex-wrap gap-x-10 gap-y-2 text-[11px] font-mono text-slate-500 uppercase tracking-wider"
          >
            <span>Gratis untuk 10 anggota</span>
            <span>Data milik Anda</span>
            <span>Tanpa kartu kredit</span>
          </motion.div>
        </div>
      </section>

      {/* ───────────── FEATURES ───────────── */}
      <section id="fitur" className="py-20 md:py-28 px-6 border-t border-slate-100">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: EASE }}
            className="max-w-2xl mb-16"
          >
            <p className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-4">
              Fitur
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mb-4 leading-tight">
              Tiga hal inti. Tidak lebih.
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Kami membangun OnTask untuk menyelesaikan masalah nyata —
              bukan menambah fitur yang tidak dipakai.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-x-12 gap-y-12">
            <Feature
              icon={<Columns3 size={18} strokeWidth={1.5} />}
              title="Papan kanban"
              desc="Kolom kustom, drag-and-drop, limit WIP. Atur alur kerja sesuai tim, bukan sebaliknya."
              delay={0}
            />
            <Feature
              icon={<ListChecks size={18} strokeWidth={1.5} />}
              title="Tugas terstruktur"
              desc="Sub-tugas, tenggat, prioritas, lampiran. Semua konteks tugas ada di satu tempat."
              delay={0.06}
            />
            <Feature
              icon={<ChartLine size={18} strokeWidth={1.5} />}
              title="Laporan progres"
              desc="Velocity mingguan, tugas terlewat, beban per anggota. Data yang bisa ditindaklanjuti."
              delay={0.12}
            />
          </div>
        </div>
      </section>

      {/* ───────────── HOW IT WORKS ───────────── */}
      <section id="cara" className="py-20 md:py-28 px-6 border-t border-slate-100">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, ease: EASE }}
            className="max-w-2xl mb-16"
          >
            <p className="text-xs font-mono text-slate-500 uppercase tracking-wider mb-4">
              Cara kerja
            </p>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight leading-tight">
              Dari nol ke sprint pertama dalam dua menit.
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-10 md:gap-12">
            <Step n="01" title="Buat workspace" desc="Daftar dengan email atau Google. Tidak perlu kartu kredit." delay={0} />
            <Step n="02" title="Undang tim" desc="Kirim link undangan. Anggota bisa langsung bergabung dan mulai." delay={0.06} />
            <Step n="03" title="Mulai sprint" desc="Import backlog dari Trello/CSV, atau buat dari nol." delay={0.12} />
          </div>
        </div>
      </section>

      {/* ───────────── CTA ───────────── */}
      <section className="py-20 md:py-28 px-6 border-t border-slate-100">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, ease: EASE }}
          className="max-w-3xl mx-auto text-center"
        >
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight mb-4 leading-tight">
            Coba OnTask hari ini.
          </h2>
          <p className="text-slate-600 leading-relaxed mb-8 max-w-md mx-auto">
            Gratis untuk tim hingga 10 orang. Setup dalam dua menit. Tanpa kartu kredit.
          </p>
          <Link
            to="/sign-up"
            className="group inline-flex items-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-md text-sm font-medium hover:bg-slate-800 transition-colors"
          >
            Mulai sekarang
            <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </motion.div>
      </section>

      {/* ───────────── FOOTER ───────────── */}
      <footer className="border-t border-slate-100 py-12 px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 bg-slate-900 rounded flex items-center justify-center text-white text-[11px] font-semibold">
              O
            </div>
            <span className="text-sm font-medium">OnTask</span>
          </div>
          <nav className="flex flex-wrap gap-x-8 gap-y-3 text-sm text-slate-600">
            <a href="#" className="hover:text-slate-900 transition-colors">Dokumentasi</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Harga</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Blog</a>
            <a href="#" className="hover:text-slate-900 transition-colors">Kontak</a>
          </nav>
          <p className="text-xs text-slate-500 font-mono">© 2026 OnTask</p>
        </div>
      </footer>
    </div>
  );
};

// ─────────────────────────────────────────────
//  SUB-COMPONENTS
// ─────────────────────────────────────────────

function TaskPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.35, ease: EASE }}
      className="mt-16 md:mt-20 border border-slate-200 rounded-xl overflow-hidden bg-white max-w-3xl"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-5 h-5 bg-slate-900 rounded flex items-center justify-center text-white text-[10px] font-bold">
            O
          </div>
          <span className="text-sm font-medium text-slate-900">Q4 Design Sprint</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" />
          <span className="text-[11px] text-slate-500 font-mono">active</span>
        </div>
      </div>

      {/* Progress strip */}
      <div className="px-5 py-4 border-b border-slate-100 flex items-center gap-4">
        <span className="text-[11px] font-mono text-slate-500 uppercase tracking-wider">
          Progress
        </span>
        <div className="flex-1 h-1 bg-slate-100 rounded-full overflow-hidden">
          <div className="h-full bg-slate-900 rounded-full" style={{ width: '72%' }} />
        </div>
        <span className="text-[11px] font-mono text-slate-900 font-semibold">72%</span>
      </div>

      {/* Task list */}
      <div>
        <TaskRow done title="Setup CI/CD pipeline" tag="devops" date="8 Okt" />
        <TaskRow done title="User testing Q3" tag="riset" date="5 Okt" />
        <TaskRow title="Redesign onboarding flow" tag="design" date="12 Okt" />
        <TaskRow title="API rate limiting" tag="backend" date="14 Okt" active />
        <TaskRow title="Notifikasi email" tag="feature" date="18 Okt" />
      </div>
    </motion.div>
  );
}

function TaskRow({ done, title, tag, date, active }) {
  return (
    <div
      className={`flex items-center gap-3 px-5 py-3 border-b border-slate-100 last:border-0 ${
        active ? 'bg-slate-50/60' : ''
      }`}
    >
      <div
        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
          done ? 'bg-slate-900 border-slate-900' : 'border-slate-300'
        }`}
      >
        {done && (
          <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
            <path
              d="M1.5 4L3.2 5.7L6.5 2"
              stroke="white"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </div>
      <span
        className={`text-sm flex-1 truncate ${
          done ? 'text-slate-400 line-through' : 'text-slate-800'
        }`}
      >
        {title}
      </span>
      <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider hidden sm:block">
        {tag}
      </span>
      <span className="text-[11px] text-slate-500 font-mono hidden sm:block w-12 text-right">
        {date}
      </span>
    </div>
  );
}

function Feature({ icon, title, desc, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay, ease: EASE }}
    >
      <div className="w-9 h-9 rounded-md border border-slate-200 flex items-center justify-center text-slate-700 mb-5">
        {icon}
      </div>
      <h3 className="text-[15px] font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
    </motion.div>
  );
}

function Step({ n, title, desc, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay, ease: EASE }}
    >
      <div className="text-[11px] font-mono text-slate-400 tracking-wider mb-3">{n}</div>
      <h3 className="text-[15px] font-semibold text-slate-900 mb-2">{title}</h3>
      <p className="text-sm text-slate-600 leading-relaxed">{desc}</p>
    </motion.div>
  );
}

export default LandingPage;
