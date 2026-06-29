import { useEffect, useState, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, Eye, Loader2, FileText, Check, Filter } from 'lucide-react';
import type { Article } from '../../types';
import { getArticles, updateArticleStatus, deleteArticle } from '../../services/articleService';
import { useAuthStore } from '../../store/authStore';
import { format } from 'date-fns';

export default function ArticlesList() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [filteredArticles, setFilteredArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const { profile } = useAuthStore();
  const isAdmin = profile?.role === 'super_admin' || profile?.role === 'admin';

  const loadArticles = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getArticles();
      const isEditor = profile?.role === 'editor' || profile?.permissions?.includes('review_articles');

      // Admins and Editors with review permission see all articles
      if (isAdmin || isEditor) {
        setArticles(data);
      } else {
        // Authors and normal users only see their own
        setArticles(data.filter(art => art.authorId === profile?.uid));
      }
    } catch (error: any) {
      console.error('Error loading articles', error);
    } finally {
      setLoading(false);
    }
  }, [profile]);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  useEffect(() => {
    let result = articles;
    if (statusFilter !== 'all') {
      result = result.filter(a => a.status === statusFilter);
    }
    if (searchTerm) {
      result = result.filter(a =>
        a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    setFilteredArticles(result);
  }, [searchTerm, statusFilter, articles]);

  const handlePublish = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من رغبتك في نشر هذا المقال على الموقع العام؟')) return;
    try {
      await updateArticleStatus(id, 'published');
      alert('تم نشر المقال بنجاح!');
      loadArticles();
    } catch (error) {
      console.error('Error publishing article:', error);
      alert('حدث خطأ أثناء النشر.');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('هل أنت متأكد من رغبتك في حذف هذا المقال نهائياً؟')) return;
    try {
      await deleteArticle(id);
      alert('تم حذف المقال بنجاح!');
      loadArticles();
    } catch (error) {
      console.error('Error deleting article:', error);
      alert('حدث خطأ أثناء الحذف.');
    }
  };

  const getCategoryArabicName = (cat: string) => {
    switch (cat) {
      case 'news': return 'الأخبار';
      case 'movable': return 'الآثار المنقولة';
      case 'immovable': return 'الآثار غير المنقولة';
      case 'history': return 'تاريخ الآثار';
      case 'global': return 'الآثار العالمية';
      default: return cat;
    }
  };

  return (
    <>
      <Helmet>
        <title>إدارة المقالات | المجلة الأثرية</title>
      </Helmet>

      <div className="space-y-8 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-slate-900 dark:text-white font-serif tracking-tight">إدارة المقالات</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              {profile?.role === 'super_admin' || profile?.role === 'admin'
                ? 'مراجعة ونشر مقالات الكتاب وإدارة محتوى المجلة بالكامل.' 
                : 'إنشاء وتعديل مقالاتك ومتابعة حالة مراجعتها.'}
            </p>
          </div>
          <Link
            to="/admin/articles/new"
            className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-slate-800 dark:hover:bg-slate-100 transition-all shadow-xl shadow-slate-200 dark:shadow-none"
          >
            <Plus size={18} />
            <span>مقال جديد</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2 relative">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <input
              type="text"
              placeholder="ابحث عن عنوان مقال أو قسم..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pr-12 pl-4 py-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-secondary focus:outline-none transition-all"
            />
          </div>
          <div className="relative">
            <Filter className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full pr-12 pl-4 py-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-secondary focus:outline-none appearance-none transition-all font-bold text-sm"
            >
              <option value="all">كل الحالات</option>
              <option value="published">المنشورة</option>
              <option value="pending">قيد المراجعة</option>
              <option value="draft">المسودات</option>
            </select>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-[2rem] border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="overflow-x-auto custom-scrollbar">
            <table className="w-full text-right">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-800/30 text-slate-400 dark:text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] border-b border-slate-100 dark:border-slate-800">
                  <th className="px-8 py-5">المقال</th>
                  <th className="px-6 py-5">القسم</th>
                  <th className="px-6 py-5">الحالة</th>
                  <th className="px-6 py-5">المشاهدات</th>
                  <th className="px-6 py-5">التاريخ</th>
                  <th className="px-8 py-5 text-left">الإجراءات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="px-8 py-20 text-center">
                      <div className="flex flex-col items-center gap-4">
                        <Loader2 className="animate-spin text-secondary" size={32} />
                        <p className="text-slate-400 font-bold animate-pulse">جاري جلب المقالات...</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredArticles.length > 0 ? (
                  filteredArticles.map((article) => (
                    <tr key={article.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 transition-colors group">
                      <td className="px-8 py-5">
                        <div className="flex items-center gap-4">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 flex-shrink-0">
                            {article.coverImage ? (
                              <img src={article.coverImage} className="w-full h-full object-cover" alt="" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-300 dark:text-slate-600 font-serif font-bold">م</div>
                            )}
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-slate-900 dark:text-white truncate max-w-[200px] leading-tight group-hover:text-secondary transition-colors">{article.title}</p>
                            <p className="text-[10px] text-slate-400 font-medium mt-1">#{article.id.substring(0, 8)}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-5">
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-1 rounded-lg">
                          {getCategoryArabicName(article.category)}
                        </span>
                      </td>
                      <td className="px-6 py-5">
                        {article.status === 'published' && <span className="bg-emerald-50 text-emerald-600 text-[10px] font-black uppercase px-2.5 py-1 rounded-full dark:bg-emerald-500/10 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-800/50">منشور</span>}
                        {article.status === 'pending' && <span className="bg-amber-50 text-amber-600 text-[10px] font-black uppercase px-2.5 py-1 rounded-full dark:bg-amber-500/10 dark:text-amber-400 border border-amber-100 dark:border-amber-800/50">للمراجعة</span>}
                        {article.status === 'draft' && <span className="bg-slate-100 text-slate-600 text-[10px] font-black uppercase px-2.5 py-1 rounded-full dark:bg-slate-800 dark:text-slate-400">مسودة</span>}
                      </td>
                      <td className="px-6 py-5 text-sm font-bold text-slate-500 dark:text-slate-400">
                        {article.views.toLocaleString()}
                      </td>
                      <td className="px-6 py-5 text-xs text-slate-400 font-medium">
                        {format(new Date(article.createdAt), 'yyyy/MM/dd')}
                      </td>
                      <td className="px-8 py-5">
                        <div className="flex items-center justify-end gap-2">
                          <Link to={`/article/${article.id}`} target="_blank" className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-all">
                            <Eye size={16} />
                          </Link>

                          {isAdmin && article.status !== 'published' && (
                            <button
                              onClick={() => handlePublish(article.id)}
                              className="p-2 rounded-lg text-emerald-500 hover:bg-emerald-50 dark:hover:bg-emerald-500/10 transition-all"
                              title="نشر المقال"
                            >
                              <Check size={16} />
                            </button>
                          )}

                          <Link to={`/admin/articles/edit/${article.id}`} className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-all">
                            <Edit size={16} />
                          </Link>
                          <button 
                            onClick={() => handleDelete(article.id)}
                            className="p-2 rounded-lg text-slate-400 hover:bg-red-50 dark:hover:bg-red-500/10 hover:text-red-500 transition-all"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-8 py-20 text-center text-slate-400 font-bold font-serif text-xl">
                      <div className="flex flex-col items-center gap-3">
                        <FileText size={48} className="opacity-20" />
                        لا توجد مقالات تطابق بحثك حالياً.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
