import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { useUIStore } from '../store/uiStore';
import { useAuthStore } from '../store/authStore';
import { LayoutDashboard, FileText, Users, Settings, LogOut, Menu, Moon, Sun, Bell } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import Logo from '../components/Logo';

export default function AdminLayout() {
  const { isDarkMode, toggleDarkMode, isSidebarOpen, toggleSidebar } = useUIStore();
  const { profile } = useAuthStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<any[]>([]);

  const isUser = profile?.role === 'user';

  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        const { getArticles } = await import('../services/articleService');
        const articles = await getArticles();

        if (isUser) {
          // For normal users: notify about new published articles AND their own article status
          const oneDayAgo = new Date();
          oneDayAgo.setDate(oneDayAgo.getDate() - 1);

          const newPublished = articles.filter(a => a.status === 'published' && new Date(a.createdAt) > oneDayAgo);
          const myArticlesStatus = articles.filter(a => a.authorId === profile?.uid && (a.status === 'published' || a.status === 'pending'));

          setNotifications([...newPublished, ...myArticlesStatus].slice(0, 5));
        } else {
          // For admins/editors: notify about pending articles
          const { getUserById } = await import('../services/userService');
          const pendingArticles = articles.filter(a => a.status === 'pending').slice(0, 5);

          const withAuthors = await Promise.all(pendingArticles.map(async (art) => {
            const author = await getUserById(art.authorId);
            return { ...art, authorName: author?.displayName || 'مؤلف غير معروف' };
          }));
          setNotifications(withAuthors);
        }
      } catch {}
    };
    fetchNotifications();
  }, [isUser, profile?.uid]);

  const navLinks = isUser ? [
    { name: 'حسابي', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'طلب نشر مقال', path: '/admin/articles/new', icon: <FileText size={20} /> },
    { name: 'الإعدادات', path: '/admin/settings', icon: <Settings size={20} /> },
  ] : [
    { name: 'الرئيسية', path: '/admin', icon: <LayoutDashboard size={20} /> },
    { name: 'المقالات', path: '/admin/articles', icon: <FileText size={20} /> },
    ...(profile?.role === 'super_admin' || profile?.role === 'admin' ? [{ name: 'المستخدمين والمهام', path: '/admin/users', icon: <Users size={20} /> }] : []),
    { name: 'الإعدادات', path: '/admin/settings', icon: <Settings size={20} /> },
  ];

  return (
    <div className="min-h-screen flex bg-background dark:bg-background-dark font-sans">
      {/* Sidebar Overlay for Mobile */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={toggleSidebar}
            className="fixed inset-0 bg-black/50 z-20 lg:hidden backdrop-blur-sm"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={`fixed lg:static inset-y-0 right-0 z-30 w-72 bg-white dark:bg-slate-900 shadow-sm lg:shadow-none border-l border-slate-200 dark:border-slate-800 flex flex-col transition-all duration-500 ease-in-out ${isSidebarOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}`}>
        <div className="p-8 border-b border-slate-100 dark:border-slate-800/50">
          <Link to="/" className="hover:opacity-80 transition-opacity">
            <Logo size={36} />
          </Link>
          <div className="mt-6 flex items-center gap-2 px-1">
            <div className="w-1.5 h-1.5 rounded-full bg-secondary"></div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              {isUser ? 'لوحة المتطوع' : 'نظام الإدارة'}
            </span>
          </div>
        </div>
        
        <nav className="flex-1 px-4 py-8 space-y-1 overflow-y-auto custom-scrollbar">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path || (link.path !== '/admin' && location.pathname.startsWith(link.path));
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`group flex items-center gap-3 px-5 py-3.5 rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 shadow-md'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <span className={`transition-colors duration-200 ${isActive ? 'text-secondary' : 'group-hover:text-secondary'}`}>
                  {link.icon}
                </span>
                <span className="font-bold text-xs uppercase tracking-wider">{link.name}</span>
              </Link>
            );
          })}
        </nav>
        
        <div className="p-6 space-y-6 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-3 px-2">
            <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-900 dark:text-white font-bold border border-slate-200 dark:border-slate-700">
              {profile?.displayName?.charAt(0) || 'م'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[11px] font-black text-slate-900 dark:text-white truncate uppercase tracking-tighter">{profile?.displayName || 'المستخدم'}</p>
              <p className="text-[9px] font-black text-secondary uppercase tracking-[0.2em]">{profile?.role || 'admin'}</p>
            </div>
          </div>

          <button
            onClick={async () => {
              const { supabase } = await import('../config/supabase');
              await supabase.auth.signOut();
              useAuthStore.getState().setProfile(null);
              navigate('/login');
            }}
            className="flex items-center justify-center gap-2 px-4 py-3 w-full text-red-500 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all duration-200 font-bold text-[10px] uppercase tracking-widest border border-transparent hover:border-red-100 dark:hover:border-red-900/20"
          >
            <LogOut size={14} />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        <header className="h-20 bg-white/70 dark:bg-surface-dark/80 backdrop-blur-xl border-b border-slate-200 dark:border-gray-800 flex justify-between items-center px-8 z-10">
          <div className="flex items-center gap-4">
            <button onClick={toggleSidebar} className="lg:hidden p-2.5 rounded-2xl text-slate-500 hover:bg-slate-100 dark:hover:bg-gray-800 transition-all">
              <Menu size={22} />
            </button>
            <div className="hidden md:block">
              <h1 className="text-lg font-black text-slate-900 dark:text-white">لوحة التحكم</h1>
              <p className="text-xs text-slate-400 font-bold">مرحباً بك مجدداً، {profile?.displayName?.split(' ')[0]}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="relative">
              <button
                onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                className={`relative p-2.5 rounded-2xl transition-all ${isNotificationsOpen ? 'bg-slate-900 dark:bg-primary text-white shadow-lg' : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-gray-800'}`}
              >
                <Bell size={20} />
                {notifications.length > 0 && (
                  <span className="absolute top-2.5 right-2.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white dark:border-surface-dark animate-bounce"></span>
                )}
              </button>

              <AnimatePresence>
                {isNotificationsOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    className="absolute left-0 mt-4 w-80 bg-white dark:bg-surface-dark rounded-[2rem] shadow-2xl border border-slate-100 dark:border-gray-800 z-50 overflow-hidden"
                  >
                    <div className="p-6 border-b border-slate-50 dark:border-gray-800 flex justify-between items-center bg-slate-50/50 dark:bg-gray-900/50">
                      <h3 className="font-black text-sm uppercase tracking-wider text-slate-900 dark:text-white">{isUser ? 'تنبيهات مخصصة' : 'تنبيهات الإدارة'}</h3>
                      <span className="text-[10px] bg-secondary text-white px-3 py-1 rounded-full font-black shadow-lg shadow-secondary/20">{isUser ? 'جديد' : 'معلق'}</span>
                    </div>
                    <div className="max-h-[350px] overflow-y-auto custom-scrollbar">
                      {notifications.length > 0 ? (
                        notifications.map((n) => (
                          <Link
                            key={n.id}
                            to={isUser ? `/article/${n.id}` : "/admin/articles"}
                            onClick={() => setIsNotificationsOpen(false)}
                            className="block p-5 hover:bg-slate-50 dark:hover:bg-gray-800 transition-colors border-b border-slate-50 dark:border-gray-800 last:border-0"
                          >
                            {isUser ? (
                               <>
                                 <p className="text-xs font-black text-slate-900 dark:text-white line-clamp-2 mb-1.5 leading-relaxed">
                                   {n.authorId === profile?.uid ? `حالة مقالك: ${n.status === 'published' ? 'تم القبول' : 'قيد المراجعة'}` : `مقال جديد: ${n.title}`}
                                 </p>
                                 <p className="text-[10px] font-bold text-slate-400">{n.title}</p>
                               </>
                            ) : (
                               <>
                                 <p className="text-xs font-black text-slate-900 dark:text-white line-clamp-2 mb-1.5 leading-relaxed">مقال جديد بحاجة لمراجعة: {n.title}</p>
                                 <p className="text-[10px] font-bold text-secondary uppercase tracking-tighter">بواسطة: {n.authorName}</p>
                               </>
                            )}
                          </Link>
                        ))
                      ) : (
                        <div className="p-12 text-center text-slate-400">
                          <p className="text-xs font-bold uppercase tracking-widest">لا توجد تنبيهات حالياً</p>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button onClick={toggleDarkMode} className="p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800 transition">
              {isDarkMode ? <Sun size={20} className="text-secondary" /> : <Moon size={20} />}
            </button>
          </div>
        </header>
        
        <main className="flex-1 p-6 md:p-8 overflow-auto">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
