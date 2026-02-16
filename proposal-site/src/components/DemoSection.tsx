import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import { DEMO_URL } from '@/config';

export function DemoSection() {
  return (
    <section id="demo" className="py-20 sm:py-28 bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-primary-600 mb-4">
            Посмотреть демо
          </h2>
          <p className="text-lg text-slate-600 mb-10 max-w-2xl mx-auto">
            Попробуйте демо-приложение: каталог, корзина, оформление заявки.
            Без регистрации.
          </p>
          <a
            href={DEMO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-primary-600 text-white font-bold rounded-xl hover:bg-primary-700 transition shadow-lg"
          >
            <Zap size={22} />
            Открыть демо-приложение
          </a>
        </motion.div>
      </div>
    </section>
  );
}
