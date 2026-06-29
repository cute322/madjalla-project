import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuthStore } from '../../store/authStore';
import { supabase } from '../../config/supabase';
import { Lock, Mail, Loader2 } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const setProfile = useAuthStore((state) => state.setProfile);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Supabase login
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (authError) throw authError;

      if (data.user) {
        // 2. Fetch profile
        let { data: profileData, error: profileError } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        // 3. Fail-safe: If no profile exists, create one on the fly
        if (profileError || !profileData) {
          console.log("Profile missing, creating one...");

          // Identify if this is the main admin
          const isAdminEmail = data.user.email === 'cherifslimanedalila@gmail.com';

          const newProfile = {
            id: data.user.id,
            email: data.user.email,
            display_name: data.user.email?.split('@')[0] || 'المسؤول',
            role: isAdminEmail ? 'super_admin' : 'user',
            permissions: isAdminEmail ? ['all'] : [],
          };

          const { data: createdProfile, error: createError } = await supabase
            .from('profiles')
            .insert([newProfile])
            .select()
            .single();

          if (createError) {
            console.error("Critical: Could not create profile", createError);
            setError('خطأ في إنشاء ملفك الشخصي. يرجى مراجعة إعدادات قاعدة البيانات.');
            return;
          }
          profileData = createdProfile;
        }

        // 4. Set profile and navigate
        setProfile({
          uid: data.user.id,
          email: data.user.email || null,
          displayName: profileData.display_name,
          role: profileData.role,
          permissions: profileData.permissions || [],
        });

        navigate('/admin');
      }
    } catch (err: any) {
      console.error(err);
      setError('بيانات الدخول غير صحيحة أو الحساب غير موجود.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Helmet>
        <title>تسجيل الدخول | المجلة الأثرية</title>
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
              <div className="w-16 h-16 mx-auto bg-gradient-to-tr from-secondary to-yellow-600 rounded-2xl flex items-center justify-center shadow-gold mb-6">
                <Lock size={32} className="text-white" />
              </div>
              <h1 className="text-2xl font-bold font-serif text-primary dark:text-white mb-2">الدخول للإدارة</h1>
              <p className="text-gray-500 dark:text-gray-400 text-sm">مخصص فقط لفريق العمل والمحررين</p>
            </div>

            {error && (
              <div className="bg-red-50 dark:bg-red-500/10 border-l-4 border-red-500 text-red-700 dark:text-red-400 p-4 rounded-lg mb-6 text-sm font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-6">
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
                    autoComplete="off"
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
                    autoComplete="new-password"
                    className="w-full pr-10 pl-4 py-3 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-secondary focus:border-transparent outline-none transition shadow-inner"
                    placeholder="••••••••"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-primary to-primary-light hover:from-primary-light hover:to-primary text-white font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-70"
              >
                {loading ? <Loader2 className="animate-spin" size={20} /> : 'تسجيل الدخول'}
              </button>

              <div className="text-center mt-6 space-y-4">
                <Link to="/register" className="text-sm text-secondary hover:underline block">
                  ليس لديك حساب؟ سجل كمتطوع الآن
                </Link>
                <Link to="/" className="text-xs text-gray-400 hover:text-primary block">
                  العودة للمجلة كزائر
                </Link>
              </div>

            </form>
          </div>
        </motion.div>
      </div>
    </>
  );
}
