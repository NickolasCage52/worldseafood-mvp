import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { TARIFFS } from '@/data/tariffs';
import { CONTACT_TELEGRAM } from '@/config';

export function TariffsSection() {
  const [selectedTariff, setSelectedTariff] = useState<string | null>(null);

  return (
    <section id="tariffs" className="py-20 sm:py-28 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-primary-600 mb-4">
            Тарифы
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Выберите объём под ваши задачи. Оплата поэтапная.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {TARIFFS.map((tariff, i) => (
            <motion.div
              key={tariff.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              onClick={() => setSelectedTariff(selectedTariff === tariff.id ? null : tariff.id)}
              className={`rounded-2xl border-2 p-8 cursor-pointer transition-all ${
                selectedTariff === tariff.id
                  ? 'border-primary-500 bg-white shadow-xl scale-[1.02]'
                  : 'border-slate-200 bg-white hover:border-primary-300 hover:shadow-lg'
              }`}
            >
              <h3 className="text-xl font-bold text-primary-600">{tariff.name}</h3>
              <p className="text-slate-600 text-sm mt-1">{tariff.subtitle}</p>
              <div className="mt-6">
                <span className="text-3xl font-bold text-slate-900">
                  {tariff.priceFormatted}
                </span>
              </div>
              <p className="text-sm text-slate-500 mt-2">{tariff.duration}</p>
              <p className="text-sm text-slate-500">{tariff.hoursPerWeek}</p>
              <p className="text-sm font-medium text-slate-700 mt-4">
                {tariff.paymentSchedule}
              </p>

              <ul className="mt-6 space-y-3">
                {tariff.includes.slice(0, 3).map((item) => (
                  <li key={item} className="flex gap-2 text-sm">
                    <Check className="text-emerald-600 shrink-0 mt-0.5" size={16} />
                    <span className="text-slate-700 line-clamp-2">{item}</span>
                  </li>
                ))}
              </ul>

              {tariff.excludes.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {tariff.excludes.slice(0, 2).map((item) => (
                    <li key={item} className="flex gap-2 text-sm text-slate-500">
                      <X className="shrink-0 mt-0.5" size={16} />
                      <span className="line-clamp-1">{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              <a
                href={CONTACT_TELEGRAM}
                target="_blank"
                rel="noopener noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="mt-8 block w-full py-3 rounded-xl bg-primary-600 text-white font-semibold text-center hover:bg-primary-700 transition"
              >
                Выбрать тариф
              </a>
            </motion.div>
          ))}
        </div>

        {selectedTariff && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-12 p-8 rounded-2xl bg-white border border-slate-200 shadow-lg"
          >
            <h3 className="text-xl font-bold text-primary-600 mb-4">
              Детали выбранного тарифа
            </h3>
            {(() => {
              const t = TARIFFS.find((x) => x.id === selectedTariff)!;
              return (
                <div>
                  <p className="text-lg font-semibold text-slate-800">{t.name} — {t.subtitle}</p>
                  <p className="text-slate-600 mt-2">{t.priceFormatted}, {t.duration}</p>
                  <p className="text-slate-600 mt-1">Оплата: {t.paymentSchedule}</p>
                  <ul className="mt-6 space-y-2">
                    {t.includes.map((item) => (
                      <li key={item} className="flex gap-2">
                        <Check className="text-emerald-600 shrink-0" size={18} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  {t.excludes.length > 0 && (
                    <ul className="mt-4 space-y-2 text-slate-500">
                      {t.excludes.map((item) => (
                        <li key={item} className="flex gap-2">
                          <X className="shrink-0" size={18} />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              );
            })()}
          </motion.div>
        )}
      </div>
    </section>
  );
}
