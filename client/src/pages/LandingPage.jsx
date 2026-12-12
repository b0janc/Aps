import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
// eslint-disable-next-line no-unused-vars -- used as <motion.div>
import { motion } from 'framer-motion';
import { ArrowRight, Menu, X } from 'lucide-react';

const EASE = [0.16, 1, 0.3, 1];

const FEATURES = [
  {
    n: '01',
    title: 'Papan kanban',
    desc: 'Kolom To do, Dikerjakan, Selesai. Geser kartu, status ikut berubah, semua anggota langsung melihatnya.',
    detail: 'TODO → IN_PROGRESS → DONE',
  },
  {
    n: '02',
    title: 'Tugas terstruktur',
    desc: 'Tipe, prioritas, tenggat, penanggung jawab, dan komentar. Konteks tugas tidak tercecer di chat.',
    detail: 'bug · fitur · perbaikan',
  },
  {
    n: '03',
    title: 'Laporan progres',
    desc: 'Grafik status, tugas terlambat, dan beban per anggota per project. Kelihatan siapa yang kewalahan.',
    detail: 'analitik + kalender',
  },
];

const STEPS = [
  { n: '1', title: 'Buat workspace', desc: 'Daftar dengan email atau Google. Tanpa kartu kredit.' },
  { n: '2', title: 'Undang tim', desc: 'Kirim undangan via email. Anggota langsung masuk ke workspace yang sama.' },
  { n: '3', title: 'Buat project', desc: 'Tambahkan tugas, tentukan tenggat, dan bagi ke anggota.' },
];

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
    <div className="min-h-screen bg-zinc-50 text-zinc-900 antialiased">
      {/* ───────────── NAVBAR ───────────── */}
      <header
        className={`fixed top-0 inset-x-0 z-50 bg-zinc-50 border-b ${
          scrolled || menuOpen ? 'border-zinc-200' : 'border-transparent'
        }`}
      >
        <div className="max-w-6xl mx-auto px-5 sm:px-6 h-16 flex items-center justify-between">
          <Logo />

          <nav className="hidden md:flex items-center gap-8 text-sm text-zinc-600">
            <a href="#fitur" className="hover:text-zinc-900">Fitur</a>
            <a href="#cara" className="hover:text-zinc-900">Cara kerja</a>
            <Link to="/sign-in" className="hover:text-zinc-900">Masuk</Link>
          </nav>

          <Link
            to="/sign-up"
            className="hidden md:inline-flex items-center h-9 px-4 text-sm font-semibold bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors shadow-md shadow-blue-500/20"
          >
            Coba gratis
          </Link>

          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="md:hidden p-1.5 -mr-1.5 text-zinc-700"
            aria-label="Menu"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {menuOpen && (
          <div className="md:hidden border-t border-zinc-200 bg-zinc-50">
            <div className="px-5 py-4 flex flex-col gap-1">
              <a href="#fitur" onClick={() => setMenuOpen(false)} className="py-2 text-sm text-zinc-600">Fitur</a>
              <a href="#cara" onClick={() => setMenuOpen(false)} className="py-2 text-sm text-zinc-600">Cara kerja</a>
              <Link to="/sign-in" className="py-2 text-sm text-zinc-600">Masuk</Link>
              <Link
                to="/sign-up"
                className="mt-2 text-center py-2.5 bg-blue-500 text-white rounded-full text-sm font-semibold shadow-md shadow-blue-500/20"
              >
                Coba gratis
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* ───────────── HERO ───────────── */}
      <section className="pt-28 md:pt-36 pb-16 md:pb-24 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-16 items-end">
          <div>
            <p className="eyebrow mb-6 flex items-center gap-2">
              <span className="size-1.5 rounded-full bg-blue-500" />
              Manajemen proyek untuk tim kecil
            </p>

            <h1 className="text-[52px] sm:text-7xl lg:text-[88px] font-semibold leading-[0.92] tracking-[-0.045em] mb-8">
              Proyek tim,
              <br />
              tanpa <span className="relative whitespace-nowrap">
                <span className="relative z-10">spreadsheet</span>
                <span className="absolute left-0 right-0 bottom-[0.08em] h-[0.16em] brand-gradient -z-0" />
              </span>.
            </h1>

            <p className="text-lg text-zinc-600 leading-relaxed mb-10 max-w-md">
              OnTask menyatukan papan kanban, penugasan, dan laporan progres dalam satu
              workspace. Gratis untuk tim hingga 10 orang.
            </p>

            <div className="flex flex-wrap items-center gap-6">
              <Link
                to="/sign-up"
                className="group inline-flex items-center gap-2 h-12 pl-6 pr-5 brand-gradient text-white rounded-full text-[15px] font-semibold shadow-lg shadow-blue-500/25 hover:brightness-105 transition"
              >
                Buat workspace
                <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform duration-150" />
              </Link>
              <Link to="/sign-in" className="text-sm text-zinc-600 underline underline-offset-4 decoration-zinc-300 hover:text-zinc-900 hover:decoration-zinc-900">
                Sudah punya akun? Masuk
              </Link>
            </div>
          </div>

          <TaskPanel />
        </div>

        <div className="max-w-6xl mx-auto mt-16 pt-6 border-t border-zinc-200 flex flex-wrap gap-x-10 gap-y-2 eyebrow">
          <span>Gratis untuk 10 anggota</span>
          <span>Data milik Anda</span>
          <span>Tanpa kartu kredit</span>
        </div>
      </section>

      {/* ───────────── FEATURES (ruled list, not cards) ───────────── */}
      <section id="fitur" className="py-20 md:py-28 px-5 sm:px-6 bg-zinc-900 text-zinc-100">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-[320px_1fr] gap-12 lg:gap-20">
          <div>
            <p className="eyebrow !text-zinc-500 mb-4">Fitur</p>
            <h2 className="text-4xl md:text-5xl font-semibold leading-[1.02] tracking-[-0.035em]">
              Tiga hal inti.
              <br />
              <span className="text-blue-400">Tidak lebih.</span>
            </h2>
            <p className="text-zinc-400 leading-relaxed mt-6 text-[15px]">
              Kami membangun OnTask untuk masalah yang benar-benar dihadapi tim kecil,
              bukan untuk menumpuk fitur yang tidak pernah dibuka.
            </p>
          </div>

          <ol className="border-t border-zinc-700">
            {FEATURES.map((f) => (
              <li
                key={f.n}
                className="group grid grid-cols-[48px_1fr] sm:grid-cols-[64px_1fr_200px] gap-x-4 gap-y-2 py-8 border-b border-zinc-700"
              >
                <span className="num text-sm text-zinc-500 group-hover:text-blue-400 pt-1.5">{f.n}</span>
                <div>
                  <h3 className="text-2xl font-semibold mb-2">{f.title}</h3>
                  <p className="text-zinc-400 leading-relaxed text-[15px] max-w-md">{f.desc}</p>
                </div>
                <span className="col-start-2 sm:col-start-auto font-mono text-[11px] text-zinc-500 sm:text-right pt-2">
                  {f.detail}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────────── HOW IT WORKS ───────────── */}
      <section id="cara" className="py-20 md:py-28 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto">
          <p className="eyebrow mb-4">Cara kerja</p>
          <h2 className="text-4xl md:text-5xl font-semibold leading-[1.02] tracking-[-0.035em] max-w-2xl mb-14">
            Dari nol ke project pertama dalam dua menit.
          </h2>

          <ol className="grid md:grid-cols-3 border-t-2 border-zinc-900">
            {STEPS.map((s, i) => (
              <li key={s.n} className={`pt-6 pb-2 md:pr-8 ${i > 0 ? 'md:pl-8 md:border-l border-zinc-200' : ''} max-md:border-b max-md:pb-6 max-md:border-zinc-200`}>
                <span className="font-display text-6xl font-semibold text-zinc-300 leading-none">{s.n}</span>
                <h3 className="text-lg font-semibold mt-4 mb-1.5">{s.title}</h3>
                <p className="text-sm text-zinc-600 leading-relaxed">{s.desc}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────────── CTA ───────────── */}
      <section className="px-5 sm:px-6 pb-20 md:pb-28">
        <div className="max-w-6xl mx-auto brand-gradient text-white rounded-2xl px-6 sm:px-12 py-14 md:py-16 flex flex-col md:flex-row md:items-end justify-between gap-8 shadow-xl shadow-blue-500/20">
          <div>
            <h2 className="text-4xl md:text-5xl font-semibold leading-[1.02] tracking-[-0.035em]">
              Coba OnTask hari ini.
            </h2>
            <p className="text-white/80 mt-4 max-w-md">
              Gratis untuk tim hingga 10 orang. Setup dua menit, tanpa kartu kredit.
            </p>
          </div>
          <Link
            to="/sign-up"
            className="group self-start md:self-auto inline-flex items-center gap-2 h-12 pl-6 pr-5 bg-white text-zinc-900 rounded-full text-[15px] font-semibold hover:bg-zinc-900 hover:text-white transition-colors"
          >
            Mulai sekarang
            <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform duration-150" />
          </Link>
        </div>
      </section>

      {/* ───────────── FOOTER ───────────── */}
      <footer className="border-t border-zinc-200 py-10 px-5 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <Logo small />
          <p className="font-mono text-xs text-zinc-500">© 2026 OnTask</p>
        </div>
      </footer>
    </div>
  );
};

// ─────────────────────────────────────────────
//  SUB-COMPONENTS
// ─────────────────────────────────────────────

function Logo({ small }) {
  return (
    <Link to="/" className="flex items-center gap-2">
      <span className={`${small ? 'size-5' : 'size-6'} rounded-full border-[3px] border-zinc-900 relative`}>
        <span className="absolute -right-1 -top-1 size-2 rounded-full brand-gradient" />
      </span>
      <span className={`font-display ${small ? 'text-sm' : 'text-lg'} font-semibold tracking-tight`}>OnTask</span>
    </Link>
  );
}

function TaskPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.15, ease: EASE }}
      className="bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-2xl shadow-zinc-900/10"
    >
      <div className="flex items-center justify-between px-5 h-12 border-b border-zinc-200">
        <span className="text-sm font-semibold">Redesign aplikasi kasir</span>
        <span className="flex items-center gap-1.5 font-mono text-[11px] text-zinc-500">
          <span className="size-1.5 rounded-full bg-emerald-500" />
          aktif
        </span>
      </div>

      <div className="px-5 py-4 border-b border-zinc-200 flex items-center gap-4">
        <span className="eyebrow">Progres</span>
        <div className="flex-1 h-1.5 bg-zinc-100">
          <div className="h-full bg-blue-500" style={{ width: '60%' }} />
        </div>
        <span className="num text-xs font-semibold">3/5</span>
      </div>

      <div>
        <TaskRow done title="Wawancara 4 kasir toko Cibubur" tag="riset" who="RA" date="7 Nov" />
        <TaskRow done title="Alur pembayaran QRIS" tag="desain" who="DP" date="12 Nov" />
        <TaskRow done title="Perbaiki struk yang terpotong" tag="bug" who="FN" date="15 Nov" />
        <TaskRow active title="Mode offline saat sinyal hilang" tag="fitur" who="FN" date="26 Nov" />
        <TaskRow late title="Uji coba di 2 cabang" tag="tugas" who="RA" date="20 Nov" />
      </div>
    </motion.div>
  );
}

function TaskRow({ done, title, tag, who, date, active, late }) {
  return (
    <div
      className={`flex items-center gap-3 px-5 py-3 border-b border-zinc-100 last:border-0 ${
        active ? 'bg-blue-50' : ''
      }`}
    >
      <span
        className={`size-4 rounded-[3px] border flex items-center justify-center shrink-0 ${
          done ? 'bg-zinc-900 border-zinc-900' : 'border-zinc-300'
        }`}
      >
        {done && (
          <svg width="9" height="9" viewBox="0 0 10 10" fill="none">
            <path d="M2 5.2 4.1 7.3 8 2.8" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className={`text-sm flex-1 truncate ${done ? 'text-zinc-400 line-through decoration-zinc-300' : 'text-zinc-800'}`}>
        {title}
      </span>
      <span className="font-mono text-[10px] text-zinc-400 hidden sm:block w-12">{tag}</span>
      <span className="size-6 rounded-full bg-zinc-100 text-[10px] font-semibold text-zinc-600 flex items-center justify-center shrink-0">
        {who}
      </span>
      <span className={`num text-[11px] w-12 text-right ${late ? 'text-red-600 font-semibold' : 'text-zinc-500'}`}>
        {date}
      </span>
    </div>
  );
}

export default LandingPage;
