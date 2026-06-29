import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useNotificationStore } from '../../store/notificationStore';

export default function Contact() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const addNotification = useNotificationStore((state) => state.addNotification);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));

    addNotification('تم إرسال رسالتك بنجاح! سنرد عليك في أقرب وقت ممكن.', 'success');
    setIsSubmitting(false);
    (e.target as HTMLFormElement).reset();
  };

  return (
    <>
      <Helmet>
        <title>اتصل بنا | المجلة الأثرية</title>
      </Helmet>
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-12">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="space-y-8"
          >
            <div>
              <h1 className="text-4xl font-bold font-serif text-primary dark:text-white mb-4">تواصل معنا</h1>
              <p className="text-gray-500 dark:text-gray-400">يسعدنا استقبال استفساراتكم ومساهماتكم العلمية. فريقنا متاح للرد على تساؤلاتكم في أقرب وقت.</p>
            </div>

            <div className="space-y-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                  <Mail size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-400">البريد الإلكتروني</p>
                  <p className="font-bold text-gray-700 dark:text-gray-200">cherifslimanedalila@gmail.com</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                  <Phone size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-400">الهاتف</p>
                  <p className="font-bold text-gray-700 dark:text-gray-200">+213 (0) 555 12 34 56</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-secondary/10 flex items-center justify-center text-secondary">
                  <MapPin size={24} />
                </div>
                <div>
                  <p className="text-sm text-gray-400">المقر</p>
                  <p className="font-bold text-gray-700 dark:text-gray-200">حي الفنون، الجزائر العاصمة</p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white dark:bg-surface-dark p-8 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800"
          >
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">الاسم الكامل</label>
                <input required type="text" className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border dark:border-gray-700 focus:ring-2 focus:ring-secondary outline-none transition" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">البريد الإلكتروني</label>
                <input required type="email" className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border dark:border-gray-700 focus:ring-2 focus:ring-secondary outline-none transition" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">الموضوع</label>
                <input required type="text" className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border dark:border-gray-700 focus:ring-2 focus:ring-secondary outline-none transition" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">الرسالة</label>
                <textarea required rows={4} className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-900 border dark:border-gray-700 focus:ring-2 focus:ring-secondary outline-none transition"></textarea>
              </div>
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-4 bg-primary text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-primary-light transition shadow-lg disabled:opacity-70"
              >
                {isSubmitting ? <Loader2 className="animate-spin" size={18} /> : <Send size={18} />}
                <span>إرسال الرسالة</span>
              </button>
            </form>
          </motion.div>
        </div>
      </div>
    </>
  );
}
