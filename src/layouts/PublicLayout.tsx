import { Outlet, Link, useNavigate } from 'react-router-dom';
import { useUIStore } from '../store/uiStore';
import { useAuthStore } from '../store/authStore';
import { Moon, Sun, Search, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import Logo from '../components/Logo';

export default function PublicLayout() {
  const { isDarkMode, toggleDarkMode } = useUIStore();
  const { profile } = useAuthStore();
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/category/all?q=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false);
      setSearchQuery('');
    }
  };

  const navLinks = [
    { name: 'الرئيسية', path: '/' },
    { name: 'الأخبار', path: '/category/news' },
    { name: 'تاريخ الآثار', path: '/category/history' },
    { name: 'آثار عالمية', path: '/category/global' },
    { name: 'جميع المقالات', path: '/category/all' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background dark:bg-background-dark font-sans text-gray-800 dark:text-gray-200">
      <motion.header 
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        className={`fixed w-full top-0 z-50 transition-all duration-500 ${isScrolled ? 'bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 shadow-sm py-2' : 'bg-transparent py-4'}`}
      >
        <div className="container mx-auto px-6 flex justify-between items-center">
          <Link to="/" className="hover:opacity-80 transition-opacity">
            <Logo size={40} />
          </Link>
          
          <nav className="hidden lg:flex items-center gap-10 font-bold text-[12px] uppercase tracking-[0.2em]">
            {navLinks.map((link) => (
              <Link key={link.path} to={link.path} className="relative py-2 group text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                {link.name}
                <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-secondary transition-all duration-300 group-hover:w-full"></span>
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <button onClick={() => setIsSearchOpen(!isSearchOpen)} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                {isSearchOpen ? <X size={18} /> : <Search size={18} />}
              </button>
              <button onClick={toggleDarkMode} className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors">
                {isDarkMode ? <Sun size={18} className="text-secondary" /> : <Moon size={18} />}
              </button>
            </div>

            {profile ? (
              <Link to="/admin" className="hidden md:flex items-center gap-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest hover:bg-slate-800 dark:hover:bg-slate-100 transition-all shadow-lg shadow-slate-200 dark:shadow-none">
                <span>لوحة التحكم</span>
              </Link>
            ) : (
              <Link to="/login" className="hidden md:flex bg-slate-900 dark:bg-white text-white dark:text-slate-900 px-6 py-2.5 rounded-full text-[11px] font-black uppercase tracking-widest hover:bg-slate-800 dark:hover:bg-slate-100 transition-all">
                دخول
              </Link>
            )}

            <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="lg:hidden p-2 text-slate-900 dark:text-white">
              {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-gray-100 dark:border-gray-800"
            >
              <div className="container mx-auto px-4 py-4">
                <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
                  <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="ابحث في المقالات، الأقسام، الكلمات المفتاحية..."
                    className="w-full pr-12 pl-4 py-3 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-secondary focus:outline-none"
                    autoFocus
                  />
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden md:hidden border-t border-gray-100 dark:border-gray-800 glass"
            >
          <nav className="container mx-auto px-4 py-4 flex flex-col gap-2">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setIsMobileMenuOpen(false)}
                className="px-4 py-3 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 font-semibold transition"
              >
                {link.name}
              </Link>
            ))}
            <Link
              to="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="mt-4 bg-secondary text-white text-center py-3 rounded-xl font-bold"
            >
              تسجيل الدخول / إنشاء حساب
            </Link>
          </nav>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>
      
      <main className="flex-grow pt-20">
        <Outlet />
      </main>

      <footer className="bg-slate-900 dark:bg-slate-950 text-white py-24 mt-24 border-t border-slate-800 relative overflow-hidden">
        <div className="container mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-16 relative z-10">
          <div className="md:col-span-2 space-y-10">
            <Logo size={40} variant="light" />
            <p className="text-slate-400 text-lg leading-relaxed max-w-md font-light">
              نحن ملتزمون بتقديم أرقى المحتويات العلمية حول التراث والآثار، لربط الأجيال بجذورها الحضارية العميقة من خلال التوثيق والبحث الأكاديمي الرصين.
            </p>
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-[0.3em] mb-8 text-secondary">الاستكشاف</h3>
            <ul className="space-y-4 text-sm font-medium text-slate-400">
              <li><Link to="/about" className="hover:text-white transition-colors">عن المجلة</Link></li>
              <li><Link to="/category/all" className="hover:text-white transition-colors">الأرشيف الكامل</Link></li>
              <li><Link to="/policy" className="hover:text-white transition-colors">سياسة التحرير</Link></li>
              <li><Link to="/contact" className="hover:text-white transition-colors">تواصل معنا</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-black uppercase tracking-[0.3em] mb-8 text-secondary">بوابة الباحثين</h3>
            <ul className="space-y-4 text-sm font-medium text-slate-400">
              <li><Link to="/login" className="hover:text-white transition-colors">نظام الإدارة</Link></li>
              <li><Link to="/register" className="hover:text-white transition-colors">تقديم مقال للبحث</Link></li>
            </ul>
          </div>
        </div>
        <div className="container mx-auto px-6 text-center text-[10px] text-slate-600 mt-24 pt-8 border-t border-slate-800/50 uppercase tracking-[0.4em] font-bold">
          &copy; {new Date().getFullYear()} المجلة الأثرية العلمية - جميع الحقوق محفوظة
        </div>
      </footer>
    </div>
  );
}
