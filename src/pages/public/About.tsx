import { Helmet } from 'react-helmet-async';
import { motion } from 'framer-motion';

export default function About() {
  return (
    <>
      <Helmet>
        <title>من نحن | المجلة الأثرية</title>
      </Helmet>
      <div className="container mx-auto px-4 py-16 max-w-4xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-surface-dark p-8 md:p-12 rounded-3xl shadow-sm border border-gray-100 dark:border-gray-800"
        >
          <h1 className="text-4xl font-bold font-serif text-primary dark:text-white mb-8 border-b-4 border-secondary pb-2 inline-block">من نحن</h1>
          <div className="prose prose-lg dark:prose-invert max-w-none space-y-6">
            <p>
              المجلة الأثرية هي منصة رقمية متخصصة في نشر الأبحاث والمقالات المتعلقة بعلم الآثار والتراث الثقافي، مع تركيز خاص على الكنوز الأثرية في الجزائر والوطن العربي.
            </p>
            <p>
              نحن نهدف إلى جسر الهوة بين البحث العلمي المتخصص والجمهور العام، من خلال تقديم معلومات دقيقة وموثقة بأسلوب شيق وجذاب بصرياً.
            </p>
            <h2 className="text-2xl font-bold font-serif text-primary dark:text-white mt-8">رؤيتنا</h2>
            <p>
              أن نكون المرجع الأول للباحثين والمثقفين المهتمين بالتراث الإنساني، وأن نساهم في رفع الوعي بأهمية الحفاظ على الآثار كجزء لا يتجزأ من الهوية والذاكرة الجماعية.
            </p>
          </div>
        </motion.div>
      </div>
    </>
  );
}
