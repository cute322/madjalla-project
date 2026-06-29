import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import TipTapEditor from '../../components/editor/TipTapEditor';
import { Upload, Sparkles, Save, Send } from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import mammoth from 'mammoth';
import { motion } from 'framer-motion';

export default function CreateArticle() {
  const { profile } = useAuthStore();
  const isUser = profile?.role === 'user';
  const isAdmin = profile?.role === 'super_admin' || profile?.role === 'admin';

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [coverImage, setCoverImage] = useState('');
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showWarning, setShowWarning] = useState(isUser);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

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

  const handleSave = async (status: 'draft' | 'pending' | 'published') => {
    if (!title || !content || !category) {
      alert('يرجى تعبئة العنوان والمحتوى والقسم.');
      return;
    }

    setIsSaving(true);
    try {
      const { createArticle, uploadArticleImage } = await import('../../services/articleService');
      const authorId = profile?.uid || 'unknown';

      let finalImageUrl = coverImage;

      // Upload image to Supabase Storage if a file was selected
      if (coverFile) {
        try {
          finalImageUrl = await uploadArticleImage(coverFile);
        } catch (uploadError) {
          console.error('Error uploading cover image:', uploadError);
          // Fallback to base64 if upload fails and it's not too large,
          // but better to warn or continue if possible.
        }
      }

      // Only super_admin or admin can publish immediately
      const finalStatus = (status === 'published' && !isAdmin)
        ? 'pending'
        : status;

      // Simple slug generation that handles Arabic characters better
      const baseSlug = title
        .trim()
        .replace(/\s+/g, '-')
        .replace(/[^\u0600-\u06FFa-zA-Z0-9-]/g, '');

      const slug = `${baseSlug || 'article'}-${Math.random().toString(36).substring(2, 7)}`;

      await createArticle({
        title,
        slug: slug || Date.now().toString(),
        content,
        category,
        status: finalStatus,
        authorId,
        coverImage: finalImageUrl,
      });

      let message = 'تم الإرسال للمراجعة بنجاح';
      if (finalStatus === 'draft') message = 'تم الحفظ كمسودة بنجاح';
      if (finalStatus === 'published') message = 'تم نشر المقال بنجاح';

      alert(message);
      navigate('/admin/articles');
    } catch (error: any) {
      console.error('Error saving article:', error);
      alert(`حدث خطأ أثناء حفظ المقال: ${error.message || 'يرجى المحاولة مرة أخرى'}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>مقال جديد | المجلة الأثرية</title>
      </Helmet>

      <div className="space-y-6 max-w-5xl mx-auto pb-10">
        {showWarning && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-amber-50 dark:bg-amber-900/20 border-r-4 border-secondary p-6 rounded-l-2xl shadow-sm"
          >
            <h3 className="font-bold text-amber-900 dark:text-amber-200 mb-2">تنبيه قبل تقديم المقال</h3>
            <p className="text-sm text-amber-800 dark:text-amber-300 mb-4">
              يرجى التأكد من أن جميع معلوماتك الشخصية في الإعدادات (الاسم الحقيقي، البريد) صحيحة تماماً. لن يتم مراجعة أو قبول أي مقال مقدم ببيانات وهمية أو مستعارة.
            </p>
            <button 
              onClick={() => setShowWarning(false)}
              className="bg-secondary text-white px-4 py-2 rounded-lg text-xs font-bold"
            >
              فهمت ذلك، المعلومات صحيحة
            </button>
          </motion.div>
        )}

        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold font-serif text-gray-900 dark:text-gray-100">
            {isUser ? 'تقديم طلب نشر مقال' : 'إضافة مقال جديد'}
          </h1>
          <div className="flex gap-3">
            {!isUser && (
              <button
                onClick={() => handleSave('draft')}
                disabled={isSaving}
                className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-200 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition shadow-sm disabled:opacity-50"
              >
                <Save size={18} />
                <span>حفظ كمسودة</span>
              </button>
            )}
            <button
              onClick={() => handleSave(isAdmin ? 'published' : 'pending')}
              disabled={isSaving || (isUser && showWarning)}
              className="flex items-center gap-2 px-6 py-2 bg-gradient-to-l from-primary to-primary-light text-white rounded-xl hover:shadow-lg transition-all disabled:opacity-50"
            >
              <Send size={18} />
              <span>{isAdmin ? 'نشر المقال' : 'إرسال للمراجعة'}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Editor Section */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-sm space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">عنوان المقال</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary focus:outline-none"
                  placeholder="أدخل عنوان المقال هنا..."
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">محتوى المقال</label>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => fileInputRef.current?.click()}
                      className="flex items-center gap-1 text-xs text-primary hover:underline"
                    >
                      <Upload size={14} />
                      استيراد ملف Word
                    </button>
                    <input 
                      type="file" 
                      accept=".docx" 
                      ref={fileInputRef} 
                      className="hidden" 
                      onChange={handleWordImport}
                    />
                    
                    <button className="flex items-center gap-1 text-xs text-purple-600 hover:underline">
                      <Sparkles size={14} />
                      AI Assistant
                    </button>
                  </div>
                </div>
                <TipTapEditor content={content} onChange={setContent} />
              </div>
            </div>
          </div>

          {/* Sidebar Settings Section */}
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
                  <option value="">اختر القسم...</option>
                  <option value="news">الأخبار</option>
                  <option value="movable">الآثار المنقولة</option>
                  <option value="immovable">الآثار غير المنقولة</option>
                  <option value="history">تاريخ الآثار</option>
                  <option value="global">الآثار العالمية</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">صورة الغلاف</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  ref={coverInputRef} 
                  className="hidden" 
                  onChange={handleCoverUpload} 
                />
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
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
