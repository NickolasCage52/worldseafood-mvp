import { motion } from 'framer-motion';
import { ExternalLink } from 'lucide-react';
import { COMPETITORS, POSITIONING_COPY } from '@/data/competitors';

export function CompetitorsSection() {
  return (
    <section id="competitors" className="py-20 sm:py-28 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-primary-600 mb-4">
            Конкуренты
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-8">
            {POSITIONING_COPY}
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100"
        >
          <h3 className="text-lg font-semibold text-slate-800 mb-6">
            Примеры: витрина + корзина
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {COMPETITORS.map((c) => (
              <a
                key={c.url}
                href={c.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between gap-2 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition border border-slate-100"
              >
                <span className="font-medium text-slate-800 truncate">{c.name}</span>
                <ExternalLink className="shrink-0 text-slate-400" size={16} />
              </a>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
