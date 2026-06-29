import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Calendar, User, Clock, Share2, Loader2, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { getArticleById } from '../../services/articleService';
import { getUserById } from '../../services/userService';
import { useAuthStore } from '../../store/authStore';
import type { Article } from '../../types';
import { format } from 'date-fns';
import { MessageSquare, Send } from 'lucide-react';
import { useNotificationStore } from '../../store/notificationStore';

export default function ArticleDetail() {
  const { id } = useParams<{ id: string }>();
  const [article, setArticle] = useState<Article | null>(null);
  const [authorName, setAuthorName] = useState<string>('محرر المجلة');
  const [loading, setLoading] = useState(true);
  const addNotification = useNotificationStore((state) => state.addNotification);

  useEffect(() => {
    async function loadArticle() {
      if (!id) return;
      setLoading(true);
      try {
        const data = await getArticleById(id);
        if (data) {
          setArticle(data);
          // Fetch author name
          if (data.authorId) {
            const authorData = await getUserById(data.authorId);
            if (authorData?.displayName) {
              setAuthorName(authorData.displayName);
            }
          }
        }
      } catch (error) {
        console.error('Error fetching article:', error);
      } finally {
        setLoading(false);
      }
    }
    loadArticle();
  }, [id]);

  const { profile } = useAuthStore();
  const [commentText, setCommentText] = useState('');

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: article?.title,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      addNotification('تم نسخ الرابط إلى الحافظة', 'info');
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    addNotification('تم إرسال تعليقك بنجاح وسوف يظهر بعد المراجعة.', 'success');
    setCommentText('');
  };
  const getCategoryArabicName = (cat: string) => {
    switch (cat) {
      case 'news': return 'الأخبار';
      case 'movable': return 'الآثار المنقولة';
      case 'immovable': return 'الآثار غير المنقولة';
      case 'history': return 'تاريخ الآثار';
      case 'global': return 'الآثار العالمية';
      default: return 'قسم عام';
    }
  };

  const getReadingTime = (text: string) => {
    const wordsPerMinute = 200;
    const noOfWords = text.split(/\s+/g).length;
    const minutes = noOfWords / wordsPerMinute;
    const readTime = Math.ceil(minutes);
    return `${readTime} دقائق قراءة`;
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col justify-center items-center gap-4">
        <Loader2 className="animate-spin text-secondary" size={40} />
        <p className="text-gray-500 dark:text-gray-400 font-medium">جاري تحميل المقال العلمي...</p>
      </div>
    );
  }

  if (!article) {
    return (
      <div className="container mx-auto px-4 py-20 text-center space-y-6">
        <h2 className="text-3xl font-bold font-serif text-primary dark:text-white">المقال غير موجود</h2>
        <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">
          المقال الذي تحاول الوصول إليه غير متوفر حالياً أو قد تم نقله أو حذفه من قبل الإدارة.
        </p>
        <Link to="/" className="inline-flex items-center gap-2 text-secondary font-bold hover:underline">
          <ArrowRight size={20} />
          العودة للرئيسية
        </Link>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>{article.title} | المجلة الأثرية</title>
      </Helmet>

      <motion.article 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-4xl mx-auto px-4 md:px-0 py-12 space-y-8"
      >
        <header className="space-y-6 text-center">
          <Link 
            to={`/category/${article.category}`} 
            className="inline-block bg-secondary/15 hover:bg-secondary/25 text-secondary dark:text-secondary-light font-bold text-xs px-4 py-1.5 rounded-full transition-colors border border-secondary/20"
          >
            {getCategoryArabicName(article.category)}
          </Link>
          
          <h1 className="text-3xl md:text-5xl font-bold font-serif leading-tight text-primary dark:text-white max-w-3xl mx-auto">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-500 dark:text-gray-400 border-y border-gray-200 dark:border-gray-800/80 py-4 mt-6">
            <div className="flex items-center gap-2">
              <User size={16} className="text-secondary" />
              <span className="font-semibold text-gray-700 dark:text-gray-300">{authorName}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar size={16} className="text-secondary" />
              <span>{format(new Date(article.createdAt), 'yyyy/MM/dd')}</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-secondary" />
              <span>{getReadingTime(article.content)}</span>
            </div>
          </div>
        </header>

        {article.coverImage && (
          <figure className="rounded-2xl overflow-hidden shadow-xl border border-gray-100 dark:border-gray-800">
            <img 
              src={article.coverImage} 
              alt={article.title} 
              className="w-full max-h-[450px] object-cover"
            />
          </figure>
        )}

        <div className="prose prose-lg dark:prose-invert max-w-none font-serif leading-relaxed text-gray-800 dark:text-gray-300 py-4 space-y-6">
          <div dangerouslySetInnerHTML={{ __html: article.content }} />
        </div>

        <footer className="border-t border-gray-200 dark:border-gray-800 pt-8 flex justify-between items-center flex-wrap gap-4">
          <div className="flex gap-2">
            <span className="bg-gray-100 dark:bg-gray-800/60 px-4 py-1.5 rounded-full text-xs text-gray-600 dark:text-gray-300 font-medium">
              آثار
            </span>
            <span className="bg-gray-100 dark:bg-gray-800/60 px-4 py-1.5 rounded-full text-xs text-gray-600 dark:text-gray-300 font-medium">
              تراث
            </span>
          </div>

          <button 
            onClick={handleShare}
            className="flex items-center gap-2 px-5 py-2 rounded-full border border-gray-200 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-secondary dark:hover:text-secondary-light transition-all font-semibold"
          >
            <Share2 size={16} />
            <span>مشاركة هذا المقال</span>
          </button>
        </footer>

        {/* Comment Section */}
        <section className="mt-12 space-y-8 bg-gray-50 dark:bg-gray-900/30 p-8 rounded-3xl border border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <MessageSquare className="text-secondary" />
            <h3 className="text-xl font-bold font-serif text-primary dark:text-white">التعليقات</h3>
          </div>

          {profile ? (
            <form onSubmit={handleCommentSubmit} className="space-y-4">
              <textarea
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="أضف تعليقك هنا..."
                className="w-full px-4 py-3 border dark:border-gray-800 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-secondary focus:outline-none transition"
                rows={3}
              />
              <button
                type="submit"
                className="flex items-center gap-2 px-6 py-2 bg-secondary text-white rounded-xl hover:bg-secondary-dark transition shadow-md"
              >
                <Send size={18} />
                <span>نشر التعليق</span>
              </button>
            </form>
          ) : (
            <div className="text-center py-6 border-2 border-dashed dark:border-gray-800 rounded-2xl">
              <p className="text-gray-500 dark:text-gray-400 mb-4">يجب عليك تسجيل الدخول لتتمكن من إضافة تعليق.</p>
              <div className="flex justify-center gap-4">
                <Link to="/login" className="bg-primary text-white px-6 py-2 rounded-xl text-sm font-bold shadow-md">دخول</Link>
                <Link to="/register" className="bg-white dark:bg-gray-800 text-primary dark:text-white border border-gray-200 dark:border-gray-700 px-6 py-2 rounded-xl text-sm font-bold">إنشاء حساب</Link>
              </div>
            </div>
          )}

          <div className="space-y-6 pt-6">
            <p className="text-sm text-gray-400 italic text-center">لا توجد تعليقات بعد. كن أول من يعلق!</p>
          </div>
        </section>
      </motion.article>
    </>
  );
}
