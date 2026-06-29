import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getPublishedArticles } from '../../services/articleService';
import type { Article } from '../../types';

export default function Home() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchArticles() {
      try {
        const data = await getPublishedArticles();
        setArticles(data.slice(0, 6)); // Show latest 6
      } catch (error) {
        console.error('Error fetching articles:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchArticles();
  }, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1, transition: { duration: 0.5 } }
  };

  return (
    <>
      <Helmet>
        <title>الرئيسية | المجلة الأثرية</title>
      </Helmet>
      
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden -mt-20">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1566415594038-085e336e78db?q=80&w=2000&auto=format&fit=crop" 
            alt="Hero Background" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-900/60 dark:bg-slate-950/80"></div>
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background dark:to-background-dark"></div>
        </div>
        
        <div className="container mx-auto px-4 relative z-10 text-center pt-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="inline-flex items-center gap-3 px-6 py-2 rounded-full bg-white/10 border border-white/20 text-white text-[10px] font-black mb-12 backdrop-blur-md uppercase tracking-[0.4em]"
          >
            المجلة الأثرية العلمية الأولى
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl md:text-8xl font-serif font-bold text-white mb-10 leading-[1.1] tracking-tight"
          >
            نستكشف <span className="text-secondary italic">جذور</span> <br /> الحضارة الإنسانية
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-lg md:text-xl text-slate-200 font-light leading-relaxed mb-12 max-w-2xl mx-auto"
          >
            رحلة عبر الزمن في أعماق التاريخ، نقدمها لكم من خلال أبحاث علمية دقيقة ومقالات حصرية تستعرض كنوز الماضي المنسية.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="flex flex-col md:flex-row items-center justify-center gap-4"
          >
            <Link to="/category/all" className="group relative inline-flex items-center gap-3 bg-secondary text-white px-10 py-4 rounded-full font-bold shadow-2xl shadow-secondary/20 hover:shadow-gold transition-all hover:scale-105 active:scale-95 overflow-hidden">
              <span className="relative z-10 flex items-center gap-2">
                ابدأ الاستكشاف
                <ArrowLeft size={20} className="group-hover:-translate-x-1 transition-transform" />
              </span>
              <div className="absolute inset-0 bg-gradient-to-tr from-yellow-600 to-secondary opacity-0 group-hover:opacity-100 transition-opacity"></div>
            </Link>
            <Link to="/about" className="px-10 py-4 rounded-full font-bold text-white border border-white/20 hover:bg-white/10 transition-colors backdrop-blur-sm">
              تعرف على فريقنا
            </Link>
          </motion.div>
        </div>

        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 text-white/30"
        >
          <div className="w-6 h-10 rounded-full border-2 border-current flex justify-center p-1">
            <div className="w-1 h-2 bg-current rounded-full"></div>
          </div>
        </motion.div>
      </section>

      {/* Latest Articles Section */}
      <section className="py-32 relative overflow-hidden">
        <div className="container mx-auto px-4 relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-6">
            <div className="max-w-xl">
              <div className="flex items-center gap-3 text-secondary font-black text-sm uppercase tracking-[0.2em] mb-4">
                <span className="w-12 h-[2px] bg-secondary"></span>
                مختارات العدد
              </div>
              <h2 className="text-4xl md:text-5xl font-black font-serif text-primary dark:text-white leading-tight">أحدث الاكتشافات والأبحاث الأثرية</h2>
            </div>
            <Link to="/category/all" className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gray-50 dark:bg-gray-800/50 text-primary dark:text-gray-300 hover:text-secondary dark:hover:text-secondary transition-all font-bold border border-gray-100 dark:border-gray-700 group">
              تصفح الأرشيف الكامل
              <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            </Link>
          </div>

          {loading ? (
            <div className="flex flex-col justify-center items-center py-32 gap-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-secondary/20 border-t-secondary animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center font-serif font-bold text-secondary">م</div>
              </div>
              <p className="text-gray-400 font-bold animate-pulse">جاري تحميل كنوز الماضي...</p>
            </div>
          ) : articles.length > 0 ? (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-100px" }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10"
            >
              {articles.map((article, index) => (
                <motion.div key={article.id} variants={itemVariants} className={index === 0 ? 'md:col-span-2 lg:col-span-2' : ''}>
                  <Link to={`/article/${article.id}`} className={`group block h-full bg-white dark:bg-surface-dark rounded-[2.5rem] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-slate-100 dark:border-gray-800 relative ${index === 0 ? 'flex flex-col md:flex-row' : ''}`}>
                    <div className={`relative overflow-hidden ${index === 0 ? 'md:w-1/2 h-80 md:h-auto' : 'h-72'}`}>
                      <div className="absolute inset-0 bg-primary/10 group-hover:bg-transparent transition-colors z-10"></div>
                      {article.coverImage ? (
                        <img
                          src={article.coverImage}
                          alt={article.title}
                          className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-1000"
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-slate-200 to-slate-300 dark:from-gray-700 dark:to-gray-800 flex items-center justify-center">
                          <span className="text-slate-400 font-serif font-bold">م</span>
                        </div>
                      )}
                      <div className="absolute top-6 right-6 z-20">
                        <span className="bg-white/90 dark:bg-primary/90 backdrop-blur-md text-slate-900 dark:text-white text-[10px] font-black px-4 py-1.5 rounded-full shadow-xl uppercase tracking-widest border border-slate-200/50">
                          {article.category === 'news' ? 'الأخبار' :
                           article.category === 'movable' ? 'الآثار المنقولة' :
                           article.category === 'immovable' ? 'الآثار غير المنقولة' :
                           article.category === 'history' ? 'تاريخ الآثار' :
                           article.category === 'global' ? 'الآثار العالمية' : article.category}
                        </span>
                      </div>
                    </div>
                    <div className={`p-8 md:p-10 flex flex-col ${index === 0 ? 'md:w-1/2 justify-center' : 'flex-1'}`}>
                      <div className="flex items-center gap-3 mb-6 text-xs font-bold text-secondary uppercase tracking-tighter">
                        <span className="px-2 py-0.5 rounded bg-secondary/10 uppercase tracking-[0.2em]">جديد</span>
                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                        <span className="text-slate-400 font-bold">{article.createdAt ? new Date(article.createdAt).toLocaleDateString('ar-DZ', { year: 'numeric', month: 'long', day: 'numeric' }) : 'تاريخ غير معروف'}</span>
                      </div>
                      <h3 className={`${index === 0 ? 'text-3xl md:text-4xl' : 'text-2xl'} font-black font-serif text-slate-900 dark:text-white group-hover:text-secondary transition-colors line-clamp-2 leading-[1.3] mb-6`}>
                        {article.title}
                      </h3>
                      {index === 0 && (
                        <p className="text-slate-500 dark:text-gray-400 line-clamp-3 mb-8 text-lg leading-relaxed font-light">
                          {article.content.replace(/<[^>]*>/g, '').substring(0, 160)}...
                        </p>
                      )}
                      <div className="mt-auto pt-6 border-t border-slate-50 dark:border-gray-800/50 flex justify-between items-center text-sm font-black text-slate-900 dark:text-gray-300 group-hover:text-secondary transition-all">
                        <span className="flex items-center gap-2">
                          واصل القراءة
                          <ArrowLeft size={18} className="transform group-hover:-translate-x-2 transition-transform" />
                        </span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <div className="text-center py-32 bg-gray-50 dark:bg-gray-800/20 rounded-[3rem] border-2 border-dashed border-gray-200 dark:border-gray-800">
              <p className="text-gray-400 font-serif text-2xl">لا توجد مقالات منشورة في هذا القسم حالياً.</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
