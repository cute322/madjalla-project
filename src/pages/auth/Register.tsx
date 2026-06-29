import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { createUser } from '../../services/userService';
import { Lock, Mail, User, Loader2, ArrowRight } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';

export default function Register() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const setProfile = useAuthStore((state) => state.setProfile);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userProfile = await createUser({
        email,
        password,
        displayName,
        role: 'user'
      });

      setProfile(userProfile);
      navigate('/admin');
    } catch (err: any) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        setError('هذا البريد الإلكتروني مسجل مسبقاً.');
      } else {
        setError('حدث خطأ أثناء إنشاء الحساب. يرجى التأكد من إعدادات الخدمة.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>إنشاء حساب جديد | المجلة الأثرية</title>
      </Helmet>

      <div className="min-h-screen flex items-center justify-center bg-background dark:bg-background-dark p-4 relative overflow-hidden">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-gradient-to-br from-secondary/20 to-transparent rounded-full blur-[100px]"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-gradient-to-tl from-primary/20 to-transparent rounded-full blur-[100px]"></div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="w-full max-w-md"
        >
          <div className="glass rounded-3xl p-8 shadow-2xl border border-white/50 dark:border-gray-800 relative z-10">
            <div className="text-center mb-10">
              <h1 className="text-2xl font-bold font-serif text-primary dark:text-white mb-2">إنشاء حساب متطوع</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm">سجل لتتمكن من التعليق وطلب نشر مقالاتك</p>
            </div>

            <div className="bg-amber-50 dark:bg-amber-900/20 border-r-4 border-secondary p-4 mb-6 rounded-l-xl">
              <p className="text-xs text-amber-900 dark:text-amber-200 leading-relaxed font-bold">
                ⚠️ تنبيه هام: لا نقبل البريد الإلكتروني الوهمي أو الأسماء المستعارة. للحصول على الموافقة لنشر مقالاتك، يجب أن يكون اسمك حقيقياً ومعلوماتك مطابقة للواقع، وإلا سيتم رفض المقالات كلياً بسبب نقص البيانات.
              </p>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-500/10 border-l-4 border-red-500 text-red-700 dark:text-red-400 p-4 rounded-lg mb-6 text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleRegister} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">الاسم الكامل</label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <User size={18} className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition shadow-inner"
                    placeholder="أدخل اسمك الكامل"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">البريد الإلكتروني</label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <Mail size={18} className="text-gray-400" />
                  </div>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition shadow-inner"
                    placeholder="name@example.com"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">كلمة المرور</label>
                <div className="relative">
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                    <Lock size={18} className="text-gray-400" />
                  </div>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition shadow-inner"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-secondary to-yellow-600 hover:from-yellow-600 hover:to-secondary text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : 'إنشاء الحساب'}
              </button>

              <div className="text-center mt-6">
                <Link to="/login" className="text-sm text-primary dark:text-secondary hover:underline flex items-center justify-center gap-1">
                  لديك حساب بالفعل؟ سجل الدخول
                  <ArrowRight size={14} className="rotate-180" />
                </Link>
              </div>
            </form>
          </div>
        </motion.div>
      </div>
    </>
  );
}
