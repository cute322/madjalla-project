import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { useAuthStore } from '../../store/authStore';
import { User, Mail, Shield, Save, Loader2 } from 'lucide-react';
import { supabase } from '../../config/supabase';

export default function Settings() {
  const { profile, setProfile } = useAuthStore();
  const [displayName, setDisplayName] = useState(profile?.displayName || '');
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    setIsSaving(true);
    setMessage({ type: '', text: '' });

    try {
      // Update profile in Supabase
      const { error } = await supabase
        .from('profiles')
        .update({
          display_name: displayName,
          updated_at: new Date().toISOString()
        })
        .eq('id', profile.uid);

      if (error) throw error;

      // Update Local State
      setProfile({ ...profile, displayName });

      setMessage({ type: 'success', text: 'تم تحديث البيانات بنجاح!' });
    } catch (error: any) {
      console.error('Error updating profile:', error);
      setMessage({ type: 'error', text: `حدث خطأ أثناء التحديث: ${error.message}` });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>الإعدادات | المجلة الأثرية</title>
      </Helmet>

      <div className="max-w-2xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold font-serif text-gray-900 dark:text-white mb-2">إعدادات الحساب</h1>
          <p className="text-gray-500 dark:text-gray-400">تحديث معلوماتك الشخصية وصورة الملف الشخصي.</p>
        </div>

        {message.text && (
          <div className={`p-4 rounded-xl text-sm font-medium ${message.type === 'success' ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-400' : 'bg-red-50 text-red-700 dark:bg-red-500/10 dark:text-red-400'}`}>
            {message.text}
          </div>
        )}

        <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden">
          <form onSubmit={handleSave} className="p-6 md:p-8 space-y-6">
            <div className="flex items-center gap-6 mb-8">
              <div className="w-20 h-20 rounded-2xl bg-primary flex items-center justify-center text-white text-3xl font-bold shadow-lg">
                {profile?.displayName?.charAt(0) || 'م'}
              </div>
              <button type="button" className="text-sm font-bold text-secondary hover:underline">تغيير صورة الملف الشخصي</button>
            </div>

            <div className="grid grid-cols-1 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                  <User size={16} />
                  الاسم الكامل
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border dark:border-gray-700 focus:ring-2 focus:ring-secondary outline-none transition text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                  <Mail size={16} />
                  البريد الإلكتروني
                </label>
                <input
                  type="email"
                  disabled
                  value={profile?.email || ''}
                  className="w-full px-4 py-3 rounded-xl bg-gray-100 dark:bg-gray-800/50 border dark:border-gray-700 text-gray-500 cursor-not-allowed outline-none"
                />
                <p className="text-xs text-gray-400 mt-1">لا يمكن تغيير البريد الإلكتروني حالياً.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                  <Shield size={16} />
                  نوع الصلاحية
                </label>
                <div className="px-4 py-3 rounded-xl bg-gray-100 dark:bg-gray-800/50 border dark:border-gray-700 text-gray-500 capitalize">
                  {profile?.role || 'admin'}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t dark:border-gray-800">
              <button
                type="submit"
                disabled={isSaving}
                className="flex items-center gap-2 bg-primary text-white px-8 py-3 rounded-xl font-bold hover:bg-primary-light transition-all shadow-md disabled:opacity-50"
              >
                {isSaving ? <Loader2 className="animate-spin" size={20} /> : <Save size={20} />}
                <span>حفظ التغييرات</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
