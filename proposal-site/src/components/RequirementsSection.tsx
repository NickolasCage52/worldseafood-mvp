import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Minus, HelpCircle } from 'lucide-react';
import { REQUIREMENTS, REQUIREMENT_COVERAGE } from '@/data/tariffs';
import type { Coverage } from '@/data/tariffs';

function CoverageIcon({ coverage }: { coverage: Coverage }) {
  if (coverage === 'full')
    return <Check className="text-emerald-600" size={20} />;
  if (coverage === 'partial')
    return <HelpCircle className="text-amber-600" size={20} />;
  return <Minus className="text-slate-300" size={20} />;
}

export function RequirementsSection() {
  const [showCompare, setShowCompare] = useState(false);

  return (
    <section id="requirements" className="py-20 sm:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-primary-600 mb-4">
            Запросы заказчика — что закрываем
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto mb-6">
            Ниже — список требований. Каждый тариф закрывает их по-разному.
          </p>
          <button
            onClick={() => setShowCompare(!showCompare)}
            className="px-4 py-2 rounded-lg bg-primary-100 text-primary-700 font-medium hover:bg-primary-200 transition"
          >
            {showCompare ? 'Скрыть сравнение' : 'Сравнить тарифы'}
          </button>
        </motion.div>

        <motion.ul
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="space-y-4"
        >
          {REQUIREMENTS.map((req, i) => {
            const cov = REQUIREMENT_COVERAGE.find((c) => c.requirementId === req.id);
            return (
              <motion.li
                key={req.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.03 }}
                className="flex flex-wrap items-center gap-4 p-4 rounded-xl bg-slate-50 hover:bg-slate-100 transition"
              >
                <span className="flex-1 min-w-[200px] font-medium text-slate-800">
                  {req.label}
                </span>
                {showCompare && cov && (
                  <div className="flex gap-8">
                    <span className="flex items-center gap-2 text-sm text-slate-600 w-24">
                      <CoverageIcon coverage={cov.tariff1} />
                      Минимум
                    </span>
                    <span className="flex items-center gap-2 text-sm text-slate-600 w-24">
                      <CoverageIcon coverage={cov.tariff2} />
                      Средний
                    </span>
                    <span className="flex items-center gap-2 text-sm text-slate-600 w-24">
                      <CoverageIcon coverage={cov.tariff3} />
                      Премиум
                    </span>
                  </div>
                )}
              </motion.li>
            );
          })}
        </motion.ul>

        {showCompare && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 p-4 rounded-xl bg-slate-100 text-sm text-slate-600 flex flex-wrap gap-4"
          >
            <span className="flex items-center gap-2">
              <Check className="text-emerald-600" size={16} /> Полностью
            </span>
            <span className="flex items-center gap-2">
              <HelpCircle className="text-amber-600" size={16} /> Частично (в roadmap)
            </span>
            <span className="flex items-center gap-2">
              <Minus className="text-slate-300" size={16} /> Нет в тарифе
            </span>
          </motion.div>
        )}
      </div>
    </section>
  );
}
