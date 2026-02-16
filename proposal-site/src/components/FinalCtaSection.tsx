import { motion } from 'framer-motion';
import { Zap, MessageCircle } from 'lucide-react';
import { DEMO_URL, CONTACT_TELEGRAM } from '@/config';

export function FinalCtaSection() {
  return (
    <section id="final-cta" className="py-20 sm:py-28 bg-hero-pattern relative overflow-hidden">
      <div className="absolute inset-0 bg-primary-900/95" />
      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Готовы начать?
          </h2>
          <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto">
            Выберите тариф или запишитесь на созвон — обсудим ваши задачи и сроки.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href={DEMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-4 bg-accent-light text-primary-900 font-bold rounded-xl hover:bg-white transition"
            >
              <Zap size={20} />
              Открыть демо
            </a>
            <a
              href={CONTACT_TELEGRAM}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-6 py-4 glass text-white font-semibold rounded-xl hover:bg-white/20 transition"
            >
              <MessageCircle size={20} />
              Обсудить проект
            </a>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
