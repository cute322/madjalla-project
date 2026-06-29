import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Users, FileText, CheckCircle, Clock, TrendingUp, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';

export default function Dashboard() {
  const { profile } = useAuthStore();
  const isUser = profile?.role === 'user';

  const [statsData, setStatsData] = useState({
    total: 0,
    published: 0,
    pending: 0,
    users: 0,
  });

  const [myArticles, setMyArticles] = useState<any[]>([]);

  useEffect(() => {
    async function loadStats() {
      try {
        const { getArticles } = await import('../../services/articleService');
        const articles = await getArticles();

        if (isUser) {
           const mine = articles.filter(a => a.authorId === profile?.uid);
           setMyArticles(mine);
           setStatsData({
             total: mine.length,
             published: mine.filter(a => a.status === 'published').length,
             pending: mine.filter(a => a.status === 'pending').length,
             users: 0,
           });
        } else {
          const { getUsers } = await import('../../services/userService');
          const users = await getUsers();
          setStatsData({
            total: articles.length,
            published: articles.filter(a => a.status === 'published').length,
            pending: articles.filter(a => a.status === 'pending').length,
            users: users.length,
          });
        }
      } catch (err) {
        console.error('Error loading dashboard stats:', err);
      }
    }
    loadStats();
  }, [isUser, profile?.uid]);

  const stats = isUser ? [
    { title: 'مقالاتي المقدمة', value: String(statsData.total), icon: <FileText size={24} />, color: 'from-blue-500 to-blue-600', shadow: 'shadow-blue-500/20' },
    { title: 'المقالات المقبولة', value: String(statsData.published), icon: <CheckCircle size={24} />, color: 'from-emerald-500 to-emerald-600', shadow: 'shadow-emerald-500/20' },
    { title: 'بانتظار المراجعة', value: String(statsData.pending), icon: <Clock size={24} />, color: 'from-amber-500 to-amber-600', shadow: 'shadow-amber-500/20' },
  ] : [
    { title: 'إجمالي المقالات', value: String(statsData.total), icon: <FileText size={24} />, color: 'from-blue-500 to-blue-600', shadow: 'shadow-blue-500/20' },
    { title: 'المقالات المنشورة', value: String(statsData.published), icon: <CheckCircle size={24} />, color: 'from-emerald-500 to-emerald-600', shadow: 'shadow-emerald-500/20' },
    { title: 'قيد المراجعة', value: String(statsData.pending), icon: <Clock size={24} />, color: 'from-amber-500 to-amber-600', shadow: 'shadow-amber-500/20' },
    { title: 'المستخدمين', value: String(statsData.users), icon: <Users size={24} />, color: 'from-purple-500 to-purple-600', shadow: 'shadow-purple-500/20' },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  if (isUser) {
    return (
      <>
        <Helmet>
          <title>حساب المتطوع | المجلة الأثرية</title>
        </Helmet>
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold font-serif text-primary dark:text-white mb-2">مرحباً بك، {profile?.displayName}! 👋</h1>
            <p className="text-gray-500 dark:text-gray-400">يمكنك هنا طلب نشر مقالاتك ومتابعة حالة قبولها.</p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {stats.map((stat, idx) => (
              <motion.div key={idx} variants={itemVariants} className="bg-white dark:bg-surface-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 relative overflow-hidden group">
                <div className="flex items-center justify-between relative z-10">
                  <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                  </div>
                  <div className={`p-4 rounded-2xl bg-gradient-to-br ${stat.color} text-white shadow-lg ${stat.shadow}`}>
                    {stat.icon}
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <div className="bg-white dark:bg-surface-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
            <h2 className="text-lg font-bold font-serif text-gray-900 dark:text-white mb-6">تاريخ طلباتي</h2>
            <div className="overflow-x-auto">
               {myArticles.length > 0 ? (
                 <table className="w-full text-right text-sm">
                   <thead>
                     <tr className="border-b dark:border-gray-800 text-gray-400">
                       <th className="pb-3 pr-2">عنوان المقال</th>
                       <th className="pb-3 text-center">الحالة</th>
                       <th className="pb-3 text-left pl-2">التاريخ</th>
                     </tr>
                   </thead>
                   <tbody>
                     {myArticles.map(art => (
                       <tr key={art.id} className="border-b dark:border-gray-800 last:border-0">
                         <td className="py-4 font-bold text-primary dark:text-white">{art.title}</td>
                         <td className="py-4 text-center">
                            {art.status === 'published' ? (
                              <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-[10px] font-bold">تم النشر</span>
                            ) : (
                              <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-[10px] font-bold">قيد المراجعة</span>
                            )}
                         </td>
                         <td className="py-4 text-left text-gray-400">{new Date(art.createdAt).toLocaleDateString('ar-DZ')}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>
               ) : (
                 <div className="text-center py-10 text-gray-400">لم تقم بتقديم أي مقالات بعد.</div>
               )}
            </div>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <Helmet>
        <title>لوحة التحكم | المجلة الأثرية</title>
      </Helmet>

      <div className="space-y-8">
        <div className="flex justify-between items-end">
          <div>
            <h1 className="text-3xl font-bold font-serif text-primary dark:text-white mb-2">مرحباً بك مجدداً، {profile?.displayName || 'المسؤول'}! 👋</h1>
            <p className="text-gray-500 dark:text-gray-400">إليك نظرة عامة على أداء المجلة اليوم.</p>
          </div>
          <button className="hidden md:flex items-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-4 py-2 rounded-xl text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition">
            <TrendingUp size={16} className="text-secondary" />
            تصدير التقرير
          </button>
        </div>
        
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {stats.map((stat, idx) => (
            <motion.div key={idx} variants={itemVariants} className="bg-white dark:bg-surface-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 relative overflow-hidden group">
              <div className="absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br opacity-10 rounded-full group-hover:scale-150 transition-transform duration-500 ease-out"></div>
              <div className="flex items-center justify-between relative z-10">
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 dark:text-white">{stat.value}</p>
                </div>
                <div className={`p-4 rounded-2xl bg-gradient-to-br ${stat.color} text-white shadow-lg ${stat.shadow}`}>
                  {stat.icon}
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>

        {profile?.permissions && profile.permissions.length > 0 && (
          <div className="bg-gradient-to-l from-secondary/10 to-transparent border-r-4 border-secondary p-6 rounded-2xl">
            <h2 className="text-lg font-bold font-serif text-primary dark:text-white mb-4">المهام الموكلة إليك</h2>
            <div className="flex flex-wrap gap-4">
              {profile.permissions.map(p => (
                <div key={p} className="bg-white dark:bg-surface-dark px-4 py-3 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-secondary/20 flex items-center justify-center text-secondary">
                    <CheckCircle size={16} />
                  </div>
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                    {p === 'review_articles' && 'مراجعة المقالات الجديدة'}
                    {p === 'publish_articles' && 'قبول ونشر المسودات'}
                    {p === 'manage_users' && 'إدارة حسابات الفريق'}
                    {p === 'write_articles' && 'كتابة محتوى جديد'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white dark:bg-surface-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-lg font-bold font-serif text-gray-900 dark:text-white">آخر النشاطات</h2>
            </div>
            {/* Empty State for real integration */}
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4 text-gray-400">
                <Clock size={24} />
              </div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">لا توجد نشاطات حديثة بعد.</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">سيتم عرض جميع التعديلات والنشرات هنا.</p>
            </div>
          </div>
          
          <div className="bg-white dark:bg-surface-dark p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
            <h2 className="text-lg font-bold font-serif mb-6 text-gray-900 dark:text-white">أكثر المقالات مشاهدة</h2>
            {/* Empty State for real integration */}
            <div className="flex flex-col items-center justify-center py-8 text-center h-full">
              <div className="w-16 h-16 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4 text-gray-400">
                <Eye size={24} />
              </div>
              <p className="text-gray-500 dark:text-gray-400 font-medium">قريباً...</p>
              <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">سيتم جلب الإحصائيات بعد نشر أول مقال.</p>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
