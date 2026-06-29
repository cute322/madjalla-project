import { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { motion, AnimatePresence } from 'framer-motion';
import { Users, UserPlus, Trash2, Shield, Loader2, X } from 'lucide-react';
import { createUser, getUsers, deleteUser } from '../../services/userService';
import type { User } from '../../types';
import { format } from 'date-fns';

export default function UserManagement() {
  const [usersList, setUsersList] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  
  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [role, setRole] = useState('author');
  const [permissions, setPermissions] = useState<string[]>([]);
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const availablePermissions = [
    { id: 'review_articles', label: 'دراسة ومراجعة المقالات' },
    { id: 'publish_articles', label: 'قبول ونشر المقالات' },
    { id: 'manage_users', label: 'إدارة المستخدمين' },
    { id: 'write_articles', label: 'كتابة مقالات' }
  ];

  const togglePermission = (permId: string) => {
    setPermissions(prev =>
      prev.includes(permId) ? prev.filter(p => p !== permId) : [...prev, permId]
    );
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await getUsers();
      setUsersList(data);
    } catch (err) {
      console.error('Error fetching users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      await createUser({ email, password, displayName, role, permissions });
      setModalOpen(false);
      setEmail('');
      setPassword('');
      setDisplayName('');
      setRole('author');
      setPermissions([]);
      fetchUsers();
    } catch (err: any) {
      console.error('Error adding user:', err);
      setFormError(err.message || 'حدث خطأ أثناء إضافة المستخدم.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (uid: string) => {
    if (!window.confirm('هل أنت متأكد من رغبتك في حذف هذا الحساب؟')) return;
    try {
      await deleteUser(uid);
      fetchUsers();
    } catch (err) {
      console.error('Error deleting user:', err);
      alert('حدث خطأ أثناء الحذف.');
    }
  };

  return (
    <>
      <Helmet>
        <title>إدارة المستخدمين | المجلة الأثرية</title>
      </Helmet>

      <div className="space-y-6">
        <div className="flex justify-between items-center flex-wrap gap-4">
          <div>
            <h1 className="text-2xl font-bold font-serif text-gray-900 dark:text-gray-100">إدارة المستخدمين</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400">إضافة وإدارة حسابات الكتاب والمحررين ذوي الصلاحيات الخاصة.</p>
          </div>
          <button 
            onClick={() => setModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-l from-secondary to-yellow-600 text-white rounded-xl hover:shadow-gold transition-all hover:scale-105"
          >
            <UserPlus size={20} />
            <span>إضافة مستخدم جديد</span>
          </button>
        </div>

        <div className="bg-white dark:bg-surface-dark rounded-2xl shadow-sm overflow-hidden border border-gray-100 dark:border-gray-800">
          <div className="overflow-x-auto min-h-[300px]">
            {loading ? (
              <div className="flex justify-center items-center py-20">
                <Loader2 className="animate-spin text-secondary" size={32} />
              </div>
            ) : usersList.length === 0 ? (
              <div className="flex flex-col justify-center items-center py-20 text-center">
                <Users size={48} className="text-gray-300 dark:text-gray-600 mb-4" />
                <p className="text-gray-500 dark:text-gray-400 font-medium text-lg">لا يوجد مستخدمون حالياً</p>
                <p className="text-gray-400 text-sm mb-4">أضف حسابات للمحررين لكي يستطيعوا تسجيل الدخول</p>
              </div>
            ) : (
              <table className="w-full text-right text-sm text-gray-500 dark:text-gray-400">
                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-800/50 dark:text-gray-300">
                  <tr>
                    <th scope="col" className="px-6 py-4 font-semibold">الاسم الكامل</th>
                    <th scope="col" className="px-6 py-4 font-semibold">البريد الإلكتروني</th>
                    <th scope="col" className="px-6 py-4 font-semibold">الصلاحية</th>
                    <th scope="col" className="px-6 py-4 font-semibold">تاريخ الإنشاء</th>
                    <th scope="col" className="px-6 py-4 font-semibold text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody>
                  {usersList.map((u) => (
                    <tr key={u.uid} className="bg-white border-b dark:bg-surface-dark dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition">
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-white whitespace-nowrap">
                        {u.displayName}
                      </td>
                      <td className="px-6 py-4">
                        {u.email}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1">
                          {u.role === 'super_admin' && <span className="bg-amber-100 text-amber-800 text-xs font-semibold px-2.5 py-0.5 rounded-full dark:bg-amber-900/30 dark:text-secondary border border-secondary/35">الإدارة العليا</span>}
                          {u.role === 'admin' && <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full dark:bg-blue-900/30 dark:text-blue-300 border border-blue-200">مدير إداري</span>}
                          {u.role === 'editor' && <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-2.5 py-0.5 rounded-full dark:bg-emerald-900/30 dark:text-emerald-300 border border-emerald-200">محرر مسؤول</span>}
                          {u.role === 'author' && <span className="bg-purple-100 text-purple-800 text-xs font-semibold px-2.5 py-0.5 rounded-full dark:bg-purple-900/30 dark:text-purple-300 border border-purple-200">باحث / كاتب</span>}
                          {u.role === 'user' && <span className="bg-gray-100 text-gray-800 text-xs font-semibold px-2.5 py-0.5 rounded-full dark:bg-gray-700 dark:text-gray-300 border border-gray-200">عضو متطوع</span>}
                        </div>
                        {u.permissions && u.permissions.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {u.permissions.map(p => (
                              <span key={p} className="text-[10px] bg-gray-100 dark:bg-gray-800 px-1.5 py-0.5 rounded text-gray-500">
                                {availablePermissions.find(ap => ap.id === p)?.label || p}
                              </span>
                            ))}
                          </div>
                        )}
                      </td>

                      <td className="px-6 py-4">
                        {u.createdAt ? format(new Date(u.createdAt), 'yyyy/MM/dd') : '-'}
                      </td>
                      <td className="px-6 py-4 flex justify-center gap-3">
                        {u.role !== 'super_admin' ? (
                          <button 
                            onClick={() => handleDelete(u.uid)}
                            className="text-red-500 hover:text-red-700 p-1 rounded hover:bg-red-50 dark:hover:bg-red-500/10 transition"
                            title="حذف الحساب"
                          >
                            <Trash2 size={18} />
                          </button>
                        ) : (
                          <span className="text-gray-400 dark:text-gray-600"><Shield size={18} /></span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Create User Modal */}
        <AnimatePresence>
          {modalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setModalOpen(false)}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              />
              
              <motion.div 
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white dark:bg-surface-dark rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative z-10 border border-gray-200 dark:border-gray-800"
              >
                <button 
                  onClick={() => setModalOpen(false)}
                  className="absolute left-4 top-4 p-1 rounded-full text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800"
                >
                  <X size={20} />
                </button>

                <div className="text-center mb-6">
                  <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-secondary to-yellow-600 flex items-center justify-center text-white mx-auto mb-4 shadow-gold">
                    <UserPlus size={24} />
                  </div>
                  <h2 className="text-xl font-bold font-serif text-primary dark:text-white">إضافة مستخدم جديد</h2>
                  <p className="text-xs text-gray-400 mt-1">سيتمكن المستخدم من تسجيل الدخول فوراً بالبريد وكلمة المرور المحددة.</p>
                </div>

                {formError && (
                  <div className="bg-red-50 dark:bg-red-500/10 border-l-4 border-red-500 text-red-700 dark:text-red-400 p-3 rounded-lg mb-4 text-xs font-semibold">
                    {formError}
                  </div>
                )}

                <form onSubmit={handleAddUser} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">الاسم الكامل</label>
                    <input 
                      type="text" 
                      required 
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full px-4 py-2.5 border dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-secondary focus:outline-none transition"
                      placeholder="مثال: د. أحمد محمود"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">البريد الإلكتروني</label>
                    <input 
                      type="email" 
                      required 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full px-4 py-2.5 border dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-secondary focus:outline-none transition"
                      placeholder="name@example.com"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">كلمة المرور المؤقتة</label>
                    <input 
                      type="password" 
                      required 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full px-4 py-2.5 border dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-secondary focus:outline-none transition"
                      placeholder="أدخل 6 خانات على الأقل"
                      minLength={6}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">الصفة الوظيفية</label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full px-4 py-2.5 border dark:border-gray-700 rounded-xl bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:ring-2 focus:ring-secondary focus:outline-none transition"
                    >
                      <option value="author">باحث / كاتب</option>
                      <option value="editor">محرر مسؤول</option>
                      <option value="admin">مدير إداري</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">المهام الموكلة (Permissions)</label>
                    <div className="grid grid-cols-1 gap-2">
                      {availablePermissions.map(perm => (
                        <label key={perm.id} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 cursor-pointer hover:text-primary transition">
                          <input
                            type="checkbox"
                            checked={permissions.includes(perm.id)}
                            onChange={() => togglePermission(perm.id)}
                            className="rounded border-gray-300 text-secondary focus:ring-secondary"
                          />
                          {perm.label}
                        </label>
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 bg-gradient-to-r from-primary to-primary-light text-white font-bold rounded-xl transition-all shadow-md flex items-center justify-center gap-2 hover:shadow-lg disabled:opacity-75"
                  >
                    {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : 'تأكيد الحفظ وإرسال الحساب'}
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
