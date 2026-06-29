import { useState, useRef, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TipTapEditor from '../../components/editor/TipTapEditor';
import { Upload, Save, Send, Loader2, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { getArticleById, updateArticle } from '../../services/articleService';
import mammoth from 'mammoth';

export default function EditArticle() {
  const { id } = useParams<{ id: string }>();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [status, setStatus] = useState<any>('draft');

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadArticle() {
      if (!id) return;
      try {
        const data = await getArticleById(id);
        if (data) {
          setTitle(data.title);
          setContent(data.content);
          setCategory(data.category);
          setCoverImage(data.coverImage || '');
          setStatus(data.status);
        } else {
          alert('المقال غير موجود');
          navigate('/admin/articles');
        }
      } catch (error) {
        console.error('Error loading article:', error);
      } finally {
        setIsLoading(false);
      }
    }
    loadArticle();
  }, [id, navigate]);

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCoverFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setCoverImage(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleWordImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.convertToHtml({ arrayBuffer });
      setContent(result.value);
    } catch (error) {
      console.error('Error importing Word document:', error);
      alert('حدث خطأ أثناء استيراد الملف.');
    }
  };

  const handleSave = async (newStatus?: any) => {
    if (!title || !content || !category) {
      alert('يرجى تعبئة العنوان والمحتوى والقسم.');
      return;
    }

    setIsSaving(true);
    try {
      const { uploadArticleImage } = await import('../../services/articleService');
      const finalStatus = newStatus || status;

      let finalImageUrl = coverImage;
      if (coverFile) {
        try {
          finalImageUrl = await uploadArticleImage(coverFile);
        } catch (uploadError) {
          console.error('Error uploading image:', uploadError);
        }
      }

      const baseSlug = title
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\u0600-\u06FFa-zA-Z0-9-]/g, '');

      const slug = `${baseSlug || 'article'}-${Math.random().toString(36).substring(2, 7)}`;

      await updateArticle(id!, {
        title,
        slug: slug,
        content,
        category,
        status: finalStatus,
        coverImage: finalImageUrl,
      });

      alert('تم تحديث المقال بنجاح');
      navigate('/admin/articles');
    } catch (error: any) {
      console.error('Error updating article:', error);
      alert(`حدث خطأ أثناء حفظ التعديلات: ${error.message || 'يرجى المحاولة مرة أخرى'}`);
    } finally {
      setIsSaving(false);
    }
  };

  const { profile } = useAuthStore();
  const isAdmin = profile?.role === 'super_admin' || profile?.role === 'admin';

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-[60vh]">
        <Loader2 className="animate-spin text-secondary" size={40} />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>تعديل المقال | المجلة الأثرية</title>
      </Helmet>

      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate('/admin/articles')} className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition">
              <ArrowRight size={20} />
            </button>
            <h1 className="text-2xl font-bold font-serif text-gray-900 dark:text-gray-100">تعديل المقال</h1>
          </div>
          <div className="flex gap-3">
            <button
              onClick={() => handleSave()}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition shadow-sm disabled:opacity-50"
            >
              <Save size={18} />
              <span>حفظ التعديلات</span>
            </button>
            {status !== 'published' && (
              <button
                onClick={() => handleSave(isAdmin ? 'published' : 'pending')}
                disabled={isSaving}
                className="flex items-center gap-2 px-6 py-2 bg-gradient-to-l from-primary to-primary-light text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
              >
                <Send size={18} />
                <span>{isAdmin ? 'نشر الآن' : 'إرسال للمراجعة'}</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">عنوان المقال</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:outline-none"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">محتوى المقال</label>
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1 text-xs text-primary hover:underline"
                  >
                    <Upload size={14} />
                    تحديث من ملف Word
                  </button>
                  <input type="file" accept=".docx" ref={fileInputRef} className="hidden" onChange={handleWordImport} />
                </div>
                <TipTapEditor content={content} onChange={setContent} />
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm space-y-4">
              <h3 className="font-bold border-b dark:border-gray-700 pb-2">تفاصيل المقال</h3>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">القسم</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:outline-none"
                >
                  <option value="news">الأخبار</option>
                  <option value="movable">الآثار المنقولة</option>
                  <option value="immovable">الآثار غير المنقولة</option>
                  <option value="history">تاريخ الآثار</option>
                  <option value="global">الآثار العالمية</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">صورة الغلاف</label>
                <input type="file" accept="image/*" ref={coverInputRef} className="hidden" onChange={handleCoverUpload} />
                {coverImage ? (
                  <div className="relative rounded-lg overflow-hidden group border dark:border-gray-700">
                    <img src={coverImage} alt="Cover Preview" className="w-full h-40 object-cover" />
                    <button
                      type="button"
                      onClick={() => setCoverImage('')}
                      className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white text-sm font-semibold"
                    >
                      إزالة الصورة
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => coverInputRef.current?.click()}
                    className="border-2 border-dashed dark:border-gray-700 rounded-lg p-8 text-center hover:bg-gray-50 dark:hover:bg-gray-900 transition cursor-pointer"
                  >
                    <Upload size={24} className="mx-auto mb-2 text-gray-400" />
                    <span className="text-sm text-gray-500">اضغط لرفع صورة</span>
                  </div>
                )}
              </div>

              <div className="pt-4">
                <p className="text-xs text-gray-400">الحالة الحالية:
                  <span className="font-bold text-primary dark:text-secondary mr-1">
                    {status === 'published' ? 'منشور' : status === 'pending' ? 'قيد المراجعة' : 'مسودة'}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
