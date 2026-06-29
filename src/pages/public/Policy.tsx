import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';

export default function Policy() {
  return (
    <>
      <Helmet>
        <title>سياسة النشر | المجلة الأثرية</title>
      </Helmet>
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-surface-dark p-8 md:p-12 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800"
        >
          <h1 className="text-4xl font-bold font-serif text-primary dark:text-white mb-8 border-b-4 border-secondary pb-2 inline-block">سياسة النشر</h1>
          <div className="prose prose-lg dark:prose-invert max-w-none space-y-6">
            <p>
              تلتزم المجلة الأثرية بأعلى المعايير الأخلاقية والمهنية في النشر العلمي. تهدف سياساتنا إلى ضمان دقة المعلومات وحماية الحقوق الفكرية للباحثين.
            </p>

            <h2 className="text-2xl font-bold font-serif text-primary dark:text-white mt-8">معايير المساهمات</h2>
            <ul className="list-disc pr-6 space-y-2">
              <li>يجب أن تكون المقالات أصيلة وغير منشورة مسبقاً في منصات أخرى.</li>
              <li>الالتزام بالأمانة العلمية وذكر المصادر والمراجع بشكل دقيق.</li>
              <li>الصور المرفقة يجب أن تكون ملكية خاصة للكاتب أو مرخصة للاستخدام العام مع ذكر المصدر.</li>
              <li>تخضع جميع المقالات للمراجعة من قبل هيئة التحرير قبل النشر.</li>
            </ul>

            <h2 className="text-2xl font-bold font-serif text-primary dark:text-white mt-8">حقوق الملكية</h2>
            <p>
              تحتفظ المجلة بحق نشر وتوزيع المحتوى عبر منصاتها الرقمية والمطبوعة، مع الاحتفاظ بكافة حقوق المؤلف للكاتب الأصلي.
            </p>
          </div>
        </motion.div>
      </div>
    </>
  );
}
