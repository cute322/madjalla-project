import { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, FileText, ArrowLeft } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';
import { getPublishedArticles } from '../../services/articleService';
import type { Article } from '../../types';

const categoryMap: Record<string, string> = {
  news: 'الأخبار',
  movable: 'الآثار المنقولة',
  immovable: 'الآثار غير المنقولة',
  history: 'تاريخ الآثار',
  global: 'الآثار العالمية',
  latest: 'أحدث المقالات',
  all: 'جميع المقالات',
};

const categoryGradients: Record<string, string> = {
  news: 'from-blue-900 to-blue-700',
  movable: 'from-amber-900 to-amber-700',
  immovable: 'from-emerald-900 to-emerald-700',
  history: 'from-rose-900 to-rose-700',
  global: 'from-violet-900 to-violet-700',
  latest: 'from-primary to-secondary/60',
  all: 'from-primary to-secondary/60',
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

function formatDate(dateString: string): string {
  try {
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-EG', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  } catch {
    return dateString;
  }
}

export default function Category() {
  const { categorySlug } = useParams<{ categorySlug: string }>();
  const [searchParams] = useSearchParams();
  const searchQuery = searchParams.get('q');
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  const categoryName = searchQuery 
    ? `نتائج البحث عن: "${searchQuery}"` 
    : (categoryMap[categorySlug || ''] || 'قسم غير معروف');
  const gradient = categoryGradients[categorySlug || ''] || 'from-primary to-secondary/60';

  useEffect(() => {
    const fetchArticles = async () => {
      setLoading(true);
      try {
        let allArticles = await getPublishedArticles();

        // If there's a search query, filter articles by title or content
        if (searchQuery) {
          const queryLower = searchQuery.toLowerCase();
          allArticles = allArticles.filter(
            (article) =>
              article.title.toLowerCase().includes(queryLower) ||
              article.content.toLowerCase().includes(queryLower)
          );
        }

        if (searchQuery) {
          setArticles(allArticles);
        } else if (categorySlug === 'all') {
          setArticles(allArticles);
        } else if (categorySlug === 'latest') {
          setArticles(allArticles.slice(0, 12));
        } else {
          setArticles(
            allArticles.filter(
              (article) => article.category === categorySlug
            )
          );
        }
      } catch (error) {
        console.error('Error fetching articles:', error);
        setArticles([]);
      } finally {
        setLoading(false);
      }
    };

    fetchArticles();
  }, [categorySlug, searchQuery]);

  return (
    <>
      <Helmet>
        <title>{categoryName} | المجلة الأثرية</title>
        <meta
          name="description"
          content={`تصفح مقالات قسم ${categoryName} في المجلة الأثرية`}
        />
      </Helmet>

      {/* Hero Banner */}
      <motion.section
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative py-16 mb-10 overflow-hidden rounded-2xl bg-gradient-to-l from-primary via-primary/95 to-primary/80"
      >
        {/* Decorative Pattern */}
        <div className="absolute inset-0 opacity-5">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, transparent, transparent 35px, rgba(212,175,55,0.1) 35px, rgba(212,175,55,0.1) 70px)',
            }}
          />
        </div>

        <div className="container mx-auto px-4 relative z-10 text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-secondary/80 hover:text-secondary transition-colors mb-6 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>العودة للرئيسية</span>
          </Link>

          <h1 className="text-4xl md:text-5xl font-bold font-serif text-white mb-4">
            {categoryName}
          </h1>

          {/* Decorative Gold Line */}
          <div className="flex items-center justify-center gap-3 mt-4">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-secondary" />
            <div className="w-2 h-2 rounded-full bg-secondary" />
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-secondary" />
          </div>

          {!loading && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}
              className="text-white/60 mt-4 text-lg"
            >
              {articles.length > 0
                ? `${articles.length} مقال`
                : ''}
            </motion.p>
          )}
        </div>
      </motion.section>

      {/* Content Area */}
      <div className="container mx-auto px-4 pb-16">
        {/* Loading State */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-32">
            <Loader2 className="w-12 h-12 text-secondary animate-spin mb-4" />
            <p className="text-lg text-gray-500 dark:text-gray-400 font-semibold">
              جاري تحميل المقالات...
            </p>
          </div>
        )}

        {/* Empty State */}
        {!loading && articles.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center py-32 text-center"
          >
            <div className="w-24 h-24 rounded-full bg-secondary/10 flex items-center justify-center mb-6">
              <FileText className="w-12 h-12 text-secondary" />
            </div>
            <h2 className="text-2xl font-bold text-primary dark:text-white mb-3 font-serif">
              لا توجد مقالات في هذا القسم بعد
            </h2>
            <p className="text-gray-500 dark:text-gray-400 max-w-md mb-8">
              نعمل على إضافة محتوى جديد باستمرار. تابعنا لتكون أول من يقرأ
              المقالات الجديدة.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-6 py-3 bg-secondary text-primary font-bold rounded-xl hover:bg-secondary/90 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>العودة للرئيسية</span>
            </Link>
          </motion.div>
        )}

        {/* Articles Grid */}
        {!loading && articles.length > 0 && (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {articles.map((article) => {
              const initial =
                categoryMap[article.category]?.charAt(0) ||
                article.title.charAt(0);

              return (
                <motion.div key={article.id} variants={cardVariants}>
                  <Link
                    to={`/article/${article.id}`}
                    className="block group bg-white dark:bg-surface-dark/50 rounded-2xl shadow-lg hover:shadow-2xl overflow-hidden transition-all duration-300 border border-gray-100 dark:border-white/5"
                  >
                    {/* Image / Placeholder */}
                    <div className="relative h-56 overflow-hidden">
                      {article.coverImage ? (
                        <img
                          src={article.coverImage}
                          alt={article.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                        />
                      ) : (
                        <div
                          className={`w-full h-full bg-gradient-to-br ${gradient} flex items-center justify-center group-hover:scale-110 transition-transform duration-500`}
                        >
                          <span className="text-6xl font-bold text-white/20 font-serif select-none">
                            {initial}
                          </span>
                        </div>
                      )}

                      {/* Overlay gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                      {/* Category Badge */}
                      <div className="absolute top-4 start-4">
                        <span className="px-3 py-1 text-xs font-bold rounded-full bg-secondary/90 text-primary backdrop-blur-sm">
                          {categoryMap[article.category] || article.category}
                        </span>
                      </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-5 space-y-3">
                      <h3 className="text-lg font-bold font-serif text-primary dark:text-white group-hover:text-secondary transition-colors duration-300 line-clamp-2 leading-relaxed">
                        {article.title}
                      </h3>

                      <div className="flex items-center gap-2 text-xs text-gray-400 dark:text-gray-500 pt-1">
                        <span>{article.createdAt ? formatDate(article.createdAt) : 'تاريخ غير معروف'}</span>
                        {article.views > 0 && (
                          <>
                            <span className="text-secondary/50">•</span>
                            <span>{article.views} مشاهدة</span>
                          </>
                        )}
                      </div>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </div>
    </>
  );
}
