import React, { useState, useEffect } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useUser } from '@clerk/clerk-react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { 
  CheckCircle, ArrowRight, Layout, Users, Zap, 
  BarChart3, Calendar, Shield, Menu, X 
} from 'lucide-react';

// --- ANIMATION VARIANTS ---
const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.15, delayChildren: 0.2 }
  }
};

// --- TYPEWRITER COMPONENT ---
const Typewriter = ({ words, delay = 150, deleteDelay = 80 }) => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentText, setCurrentText] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const word = words[currentWordIndex];
    
    const timer = setTimeout(() => {
      if (!isDeleting) {
        setCurrentText(word.substring(0, currentText.length + 1));
        if (currentText.length === word.length) {
          setTimeout(() => setIsDeleting(true), 2000); 
        }
      } else {
        setCurrentText(word.substring(0, currentText.length - 1));
        if (currentText.length === 0) {
          setIsDeleting(false);
          setCurrentWordIndex((prev) => (prev + 1) % words.length);
        }
      }
    }, isDeleting ? deleteDelay : delay);

    return () => clearTimeout(timer);
  }, [currentText, isDeleting, currentWordIndex, words, delay, deleteDelay]);

  return (
    <span className="inline-block min-w-[140px] md:min-w-[200px] text-left">
      {currentText}
      <span className="animate-pulse ml-1 text-slate-400">|</span>
    </span>
  );
};

// --- MAIN COMPONENT ---

const LandingPage = () => {
  const { isSignedIn, isLoaded } = useUser();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false); // State untuk Menu Mobile
  const { scrollYProgress } = useScroll();
  const y = useTransform(scrollYProgress, [0, 1], [0, -50]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  if (!isLoaded) return null;
  if (isSignedIn) return <Navigate to="/dashboard" replace />;

  return (
    <div className="min-h-screen bg-white font-sans text-slate-900 overflow-x-hidden selection:bg-indigo-100 selection:text-indigo-900">
      
      {/* --- BACKGROUND ELEMENTS --- */}
      <div className="fixed inset-0 -z-10 h-full w-full bg-white bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
      <div className="fixed left-0 right-0 top-0 -z-10 m-auto h-[200px] w-[200px] md:h-[310px] md:w-[310px] rounded-full bg-indigo-400 opacity-20 blur-[80px] md:blur-[100px]"></div>
      <div className="fixed right-0 bottom-0 -z-10 m-auto h-[200px] w-[200px] md:h-[310px] md:w-[310px] rounded-full bg-blue-400 opacity-20 blur-[80px] md:blur-[100px]"></div>

      {/* --- NAVBAR --- */}
      <nav className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled || mobileMenuOpen ? 'bg-white/90 backdrop-blur-md shadow-sm border-b border-slate-100 py-3 md:py-4' : 'bg-transparent py-4 md:py-6'
      }`}>
        <div className="max-w-7xl mx-auto px-6 flex justify-between items-center">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 bg-gradient-to-tr from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center text-white font-bold text-lg">
              O
            </div>
            <span className="text-2xl font-bold tracking-tight text-slate-900">OnTask.</span>
          </motion.div>

          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-8">
            {['Fitur', 'Solusi', 'Harga', 'Testimoni'].map((item, i) => (
              <a key={i} href="#" className="text-sm font-medium text-slate-600 hover:text-blue-600 transition-colors">
                {item}
              </a>
            ))}
          </div>

          {/* Desktop Actions */}
          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="hidden md:flex items-center gap-4"
          >
            <Link to="/sign-in" className="text-slate-600 font-medium hover:text-slate-900 transition">
              Masuk
            </Link>
            <Link 
              to="/sign-up" 
              className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-full font-medium transition-all hover:shadow-lg hover:shadow-slate-500/20 active:scale-95"
            >
              Mulai Gratis
            </Link>
          </motion.div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button 
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)} 
              className="p-2 text-slate-600 hover:text-slate-900 transition"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Menu */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="md:hidden bg-white border-b border-slate-100 overflow-hidden"
            >
              <div className="px-6 py-6 flex flex-col gap-4">
                {['Fitur', 'Solusi', 'Harga', 'Testimoni'].map((item, i) => (
                  <a key={i} href="#" className="text-base font-medium text-slate-600 hover:text-blue-600">
                    {item}
                  </a>
                ))}
                <div className="h-px bg-slate-100 my-2"></div>
                <Link to="/sign-in" className="text-base font-medium text-slate-600 hover:text-slate-900">
                  Masuk
                </Link>
                <Link 
                  to="/sign-up" 
                  className="w-full text-center px-5 py-3 bg-slate-900 text-white rounded-xl font-medium"
                >
                  Mulai Gratis
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* --- HERO SECTION --- */}
      <section className="relative pt-28 pb-16 lg:pt-48 lg:pb-32 px-6 max-w-7xl mx-auto overflow-hidden">
        <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-24">
          
          {/* Hero Content */}
          <motion.div 
            className="lg:w-1/2 text-center lg:text-left z-10 w-full"
            initial="hidden"
            animate="visible"
            variants={staggerContainer}
          >
            <motion.div variants={fadeInUp} className="inline-flex items-center gap-2 px-3 py-1.5 md:px-4 md:py-2 rounded-full bg-blue-50 border border-blue-100 text-blue-700 text-[10px] md:text-xs font-bold uppercase tracking-wide mb-6 md:mb-8">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600"></span>
              </span>
              Productivity 2.0
            </motion.div>
            
            <motion.h1 variants={fadeInUp} className="text-4xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight leading-[1.15] mb-6 text-slate-900">
              Kelola Proyek <br />
              <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent">
                <Typewriter words={["Tanpa Batas.", "Lebih Cepat.", "Lebih Efisien."]} />
              </span>
            </motion.h1>
            
            <motion.p variants={fadeInUp} className="text-base md:text-lg text-slate-500 mb-8 md:mb-10 leading-relaxed max-w-lg mx-auto lg:mx-0 font-medium">
              Satu platform untuk semua tim Anda. Rencanakan sprint, lacak progres, dan rayakan kemenangan bersama OnTask.
            </motion.p>
            
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start w-full sm:w-auto">
              <Link to="/sign-up" className="group px-8 py-4 bg-blue-600 text-white rounded-xl md:rounded-2xl font-bold text-base md:text-lg hover:bg-blue-700 transition-all shadow-xl shadow-blue-500/25 flex items-center justify-center gap-2">
                Mulai Sekarang 
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <button className="px-8 py-4 bg-white text-slate-700 border border-slate-200 rounded-xl md:rounded-2xl font-bold text-base md:text-lg hover:bg-slate-50 transition-all hover:border-slate-300 flex items-center justify-center gap-2">
                Demo
              </button>
            </motion.div>

            {/* Trusted By */}
            <motion.div variants={fadeInUp} className="mt-12 pt-8 border-t border-slate-100 hidden sm:block">
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-4">Dipercaya oleh tim inovatif</p>
              <div className="flex gap-6 justify-center lg:justify-start opacity-50 grayscale hover:grayscale-0 transition-all duration-500">
                {[1, 2, 3, 4].map((_, i) => (
                  <div key={i} className="h-6 md:h-8 w-20 md:w-24 bg-slate-200 rounded animate-pulse"></div>
                ))}
              </div>
            </motion.div>
          </motion.div>

          {/* Hero Visual - Animated Dashboard Mockup */}
          <motion.div 
            className="lg:w-1/2 relative w-full perspective-1000 mt-8 lg:mt-0"
            initial={{ opacity: 0, rotateY: 15, rotateX: 5, scale: 0.9 }}
            animate={{ opacity: 1, rotateY: -5, rotateX: 2, scale: 1 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <div className="absolute top-10 right-10 w-40 h-40 md:w-64 md:h-64 bg-violet-400/30 rounded-full blur-3xl -z-10 animate-pulse"></div>
            
            <div className="relative bg-white/60 backdrop-blur-xl border border-white/50 rounded-2xl md:rounded-3xl shadow-[0_30px_60px_-15px_rgba(0,0,0,0.1)] p-3 md:p-6 ring-1 ring-slate-900/5">
              
              {/* Fake Browser Header */}
              <div className="flex items-center gap-2 mb-4 md:mb-6 border-b border-slate-200/60 pb-4">
                <div className="flex gap-1.5">
                  <div className="w-2.5 h-2.5 rounded-full bg-red-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-amber-400"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-green-400"></div>
                </div>
                <div className="bg-slate-100 h-5 w-1/2 rounded-md mx-auto opacity-50"></div>
              </div>

              {/* Dashboard Layout Simulation */}
              <div className="flex gap-4 md:gap-6">
                <div className="w-12 md:w-16 hidden sm:flex flex-col gap-3 md:gap-4 items-center pt-2 border-r border-slate-200/50 pr-2 md:pr-4">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className={`w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl ${i === 1 ? 'bg-blue-600 shadow-lg shadow-blue-500/30' : 'bg-slate-100'} mb-2`}></div>
                  ))}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-center mb-4 md:mb-6">
                    <div>
                      <div className="h-5 md:h-6 w-24 md:w-32 bg-slate-800 rounded-md mb-2"></div>
                      <div className="h-2.5 md:h-3 w-16 md:w-20 bg-slate-300 rounded-md"></div>
                    </div>
                    <div className="flex -space-x-2">
                      {[1, 2, 3].map(i => (
                        <div key={i} className="w-6 h-6 md:w-8 md:h-8 rounded-full bg-slate-200 border-2 border-white ring-1 ring-slate-100"></div>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 md:gap-4">
                    <div className="space-y-3">
                      <div className="h-3 md:h-4 w-16 md:w-20 bg-blue-100 rounded-md mb-2"></div>
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.5 }}
                        className="p-2 md:p-3 bg-white rounded-lg md:rounded-xl shadow-sm border border-slate-100"
                      >
                         <div className="h-3 w-8 bg-orange-100 text-orange-600 rounded text-[8px] flex items-center px-1 mb-2 font-bold">HIGH</div>
                         <div className="h-2 w-3/4 bg-slate-200 rounded mb-2"></div>
                         <div className="h-2 w-1/2 bg-slate-100 rounded"></div>
                      </motion.div>
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7 }}
                        className="p-2 md:p-3 bg-white rounded-lg md:rounded-xl shadow-sm border border-slate-100"
                      >
                         <div className="h-2 w-full bg-slate-200 rounded mb-2"></div>
                         <div className="flex justify-between mt-2">
                            <div className="w-4 h-4 rounded-full bg-slate-200"></div>
                            <div className="w-10 md:w-12 h-2 bg-slate-100 rounded"></div>
                         </div>
                      </motion.div>
                    </div>

                    <div className="space-y-3">
                      <div className="h-3 md:h-4 w-16 md:w-20 bg-indigo-100 rounded-md mb-2"></div>
                      <motion.div 
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.9 }}
                        className="p-2 md:p-3 bg-white rounded-lg md:rounded-xl shadow-sm border border-slate-100 relative overflow-hidden"
                      >
                         <div className="absolute top-0 right-0 w-8 h-8 bg-green-500/10 rounded-bl-xl flex items-center justify-center">
                            <CheckCircle size={12} className="text-green-600" />
                         </div>
                         <div className="h-2 w-2/3 bg-slate-200 rounded mb-2"></div>
                         <div className="h-16 md:h-20 w-full bg-slate-50 rounded mb-2"></div>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Notification */}
              {/* Responsive: Hidden on very small screens, shown on tablet/desktop */}
              <motion.div 
                className="absolute -right-4 md:-right-8 top-12 md:top-20 bg-white p-3 md:p-4 rounded-xl md:rounded-2xl shadow-xl border border-slate-100 hidden sm:block z-20 max-w-[180px] md:max-w-none"
                initial={{ x: 50, opacity: 0, y: 0 }}
                animate={{ 
                  x: 0, 
                  opacity: 1,
                  y: [0, -15, 0] 
                }}
                transition={{ 
                  x: { delay: 1.2, duration: 0.8, type: "spring" },
                  opacity: { delay: 1.2, duration: 0.8 },
                  y: { delay: 2, duration: 4, repeat: Infinity, repeatType: "mirror", ease: "easeInOut" } 
                }}
              >
                <div className="flex items-center gap-2 md:gap-3">
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-green-100 flex items-center justify-center text-green-600 shadow-sm shrink-0">
                    <CheckCircle size={16} className="md:w-5 md:h-5" />
                  </div>
                  <div>
                    <p className="text-[10px] md:text-xs text-slate-400 font-bold uppercase tracking-wide">Status Update</p>
                    <p className="text-xs md:text-sm font-bold text-slate-800">Proyek Selesai 🚀</p>
                  </div>
                </div>
              </motion.div>

            </div>
          </motion.div>
        </div>
      </section>

      {/* --- STATS SECTION --- */}
      <section className="py-10 border-y border-slate-100 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {[
            { label: 'Pengguna Aktif', value: '12K+' },
            { label: 'Tugas Selesai', value: '1M+' },
            { label: 'Negara', value: '15+' },
            { label: 'Rating App', value: '4.9' },
          ].map((stat, idx) => (
            <div key={idx}>
              <h4 className="text-2xl md:text-4xl font-extrabold text-slate-900 mb-1">{stat.value}</h4>
              <p className="text-xs md:text-sm font-medium text-slate-500 uppercase tracking-wide">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* --- FEATURES SECTION --- */}
      <section className="py-16 md:py-24 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-b from-white to-slate-50 -z-10"></div>
        <div className="max-w-7xl mx-auto px-6">
          <motion.div 
            className="text-center mb-12 md:mb-20"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="text-blue-600 font-bold tracking-wide uppercase text-xs md:text-sm mb-3">Kenapa OnTask?</h2>
            <h3 className="text-3xl md:text-5xl font-bold text-slate-900 mb-4 md:mb-6">Fitur Superpower untuk Tim Anda.</h3>
            <p className="text-slate-600 max-w-2xl mx-auto text-base md:text-lg">
              Kami menyederhanakan alur kerja yang kompleks menjadi pengalaman yang menyenangkan dan efisien.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            <FeatureCard 
              icon={<Layout className="text-white" size={24} />}
              color="bg-blue-600"
              title="Papan Kanban Intuitif"
              desc="Visualisasikan setiap langkah proyek. Drag, drop, dan selesaikan tugas dengan kepuasan maksimal."
              delay={0.1}
            />
            <FeatureCard 
              icon={<Zap className="text-white" size={24} />}
              color="bg-amber-500"
              title="Automasi Workflow"
              desc="Biarkan robot yang bekerja. Set pengingat, assignment otomatis, dan deadline tanpa input manual."
              delay={0.2}
            />
            <FeatureCard 
              icon={<Users className="text-white" size={24} />}
              color="bg-violet-600"
              title="Kolaborasi Real-time"
              desc="Komentar, mention, dan berbagi file secara instan. Terasa seperti duduk di ruangan yang sama."
              delay={0.3}
            />
            <FeatureCard 
              icon={<BarChart3 className="text-white" size={24} />}
              color="bg-emerald-500"
              title="Analitik Mendalam"
              desc="Data yang berbicara. Pantau performa tim dan kecepatan penyelesaian proyek dengan grafik indah."
              delay={0.4}
            />
            <FeatureCard 
              icon={<Shield className="text-white" size={24} />}
              color="bg-rose-500"
              title="Keamanan Enterprise"
              desc="Data Anda adalah prioritas kami. Enkripsi tingkat bank dan kontrol akses yang ketat."
              delay={0.5}
            />
            <FeatureCard 
              icon={<Calendar className="text-white" size={24} />}
              color="bg-indigo-500"
              title="Timeline View"
              desc="Lihat gambaran besar. Rencanakan roadmap jangka panjang dengan tampilan timeline yang jelas."
              delay={0.6}
            />
          </div>
        </div>
      </section>

      {/* --- CTA SECTION --- */}
      <section className="py-12 md:py-20 px-4 md:px-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-slate-900 rounded-[2rem] md:rounded-[2.5rem] p-8 md:p-24 text-center relative overflow-hidden shadow-2xl shadow-slate-900/30">
            {/* Background Effects */}
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-10 mix-blend-overlay"></div>
            <div className="absolute -top-24 -right-24 w-64 h-64 md:w-96 md:h-96 bg-blue-500 rounded-full blur-[100px] opacity-30 animate-pulse"></div>
            <div className="absolute -bottom-24 -left-24 w-64 h-64 md:w-96 md:h-96 bg-violet-500 rounded-full blur-[100px] opacity-30 animate-pulse"></div>
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="relative z-10"
            >
              <h2 className="text-3xl md:text-6xl font-extrabold text-white mb-6 md:mb-8 tracking-tight">
                Siap mengubah cara <br/> tim Anda bekerja?
              </h2>
              <p className="text-slate-300 mb-8 md:mb-10 text-lg md:text-xl max-w-2xl mx-auto">
                Bergabunglah dengan ribuan tim produktif lainnya. Coba gratis selama 14 hari, tanpa kartu kredit.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/sign-up" className="px-10 py-4 md:py-5 bg-white text-slate-900 rounded-full font-bold text-base md:text-lg hover:bg-blue-50 transition transform hover:-translate-y-1 shadow-lg">
                  Mulai Gratis Sekarang
                </Link>
                <button className="px-10 py-4 md:py-5 bg-transparent border border-slate-700 text-white rounded-full font-bold text-base md:text-lg hover:bg-slate-800 transition">
                  Hubungi Sales
                </button>
              </div>
              <p className="mt-8 text-xs md:text-sm text-slate-500">
                <CheckCircle size={14} className="inline mr-1 text-green-500" /> 
                Tidak perlu kartu kredit • Batal kapan saja
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* --- FOOTER --- */}
      <footer className="bg-white pt-12 md:pt-20 pb-10 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-10 md:mb-16">
            <div className="col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center text-white font-bold text-lg">O</div>
                <span className="text-2xl font-bold text-slate-900">OnTask.</span>
              </div>
              <p className="text-slate-500 mb-6 max-w-xs leading-relaxed text-sm md:text-base">
                Membangun masa depan manajemen kerja. Kami membantu tim di seluruh dunia mencapai potensi terbaik mereka.
              </p>
            </div>
            
            {/* Footer Links */}
            {[
              { title: "Produk", links: ["Fitur", "Integrasi", "Harga", "Changelog"] },
              { title: "Perusahaan", links: ["Tentang Kami", "Karir", "Blog", "Kontak"] },
              { title: "Legal", links: ["Privasi", "Syarat & Ketentuan", "Keamanan"] },
            ].map((col, idx) => (
              <div key={idx}>
                <h4 className="font-bold text-slate-900 mb-4 md:mb-6">{col.title}</h4>
                <ul className="space-y-3 md:space-y-4">
                  {col.links.map((link, i) => (
                    <li key={i}>
                      <a href="#" className="text-slate-500 hover:text-blue-600 transition text-sm font-medium">{link}</a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          
          <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-slate-400 text-sm text-center md:text-left">© 2025 OnTask Inc. All rights reserved.</p>
            <div className="flex gap-8">
              <span className="text-slate-400 text-sm flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500"></div> System Normal
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

// --- SUB COMPONENTS ---

const FeatureCard = ({ icon, title, desc, delay, color }) => {
  return (
    <motion.div 
      className="group bg-white p-6 md:p-8 rounded-[1.5rem] md:rounded-[2rem] border border-slate-100 hover:border-blue-100 shadow-sm hover:shadow-2xl hover:shadow-blue-900/5 transition-all duration-300 relative overflow-hidden"
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, delay: delay }}
    >
      <div className={`absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-slate-50 to-transparent rounded-bl-[100px] -z-10 group-hover:scale-110 transition-transform duration-500`}></div>
      
      <div className={`${color} w-12 h-12 md:w-14 md:h-14 rounded-2xl flex items-center justify-center mb-6 md:mb-8 shadow-lg shadow-slate-200 group-hover:scale-110 transition-transform duration-300`}>
        {icon}
      </div>
      
      <h3 className="text-lg md:text-xl font-bold text-slate-900 mb-3 md:mb-4 group-hover:text-blue-600 transition-colors">{title}</h3>
      <p className="text-slate-500 leading-relaxed text-sm font-medium">{desc}</p>
      
      <div className="mt-6 md:mt-8 flex items-center text-blue-600 font-bold text-sm opacity-0 group-hover:opacity-100 transform translate-y-2 group-hover:translate-y-0 transition-all duration-300">
        Pelajari lebih lanjut <ArrowRight size={16} className="ml-2" />
      </div>
    </motion.div>
  );
}

export default LandingPage;