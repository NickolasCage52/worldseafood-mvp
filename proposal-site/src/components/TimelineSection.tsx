import { motion } from 'framer-motion';
import { TIMELINE_STEPS } from '@/data/timeline';

export function TimelineSection() {
  return (
    <section id="timeline" className="py-20 sm:py-28 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-primary-600 mb-4">
            Этапы работ
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Прозрачный план-график. На каждом этапе — согласование и результат.
          </p>
        </motion.div>

        <div className="relative">
          <div className="absolute left-4 md:left-1/2 top-0 bottom-0 w-0.5 bg-primary-200 -translate-x-px" />

          <div className="space-y-12">
            {TIMELINE_STEPS.map((step, i) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, x: i % 2 === 0 ? -30 : 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className={`relative flex items-start gap-8 ${
                  i % 2 === 1 ? 'md:flex-row-reverse' : ''
                }`}
              >
                <div className="absolute left-4 md:left-1/2 w-4 h-4 rounded-full bg-primary-600 -translate-x-1/2 mt-1.5 z-10" />
                <div
                  className={`ml-12 md:ml-0 md:w-[calc(50%-2rem)] ${
                    i % 2 === 1 ? 'md:text-right' : 'md:pr-12'
                  }`}
                >
                  <div className="bg-slate-50 rounded-xl p-6 border border-slate-100">
                    <span className="text-sm font-bold text-primary-600">
                      Этап {step.id}
                    </span>
                    <h3 className="text-xl font-bold text-slate-900 mt-2">
                      {step.title}
                    </h3>
                    <p className="text-slate-600 mt-2">{step.description}</p>
                  </div>
                </div>
                <div className="hidden md:block md:w-[calc(50%-2rem)]" />
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
