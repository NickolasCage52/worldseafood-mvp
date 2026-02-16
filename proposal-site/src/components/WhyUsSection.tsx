import { motion } from 'framer-motion';
import { Target, Palette, Calendar } from 'lucide-react';

const POINTS = [
  {
    icon: Target,
    title: 'Фокус на UX',
    desc: 'Не «сделать за 3 дня», а сделать качественно. Система должна быть удобной для менеджеров и клиентов.',
  },
  {
    icon: Palette,
    title: 'Опыт и подход',
    desc: 'Понимаем специфику B2B, оптовых заказов, интеграций с учётными системами.',
  },
  {
    icon: Calendar,
    title: 'Реалистичные сроки',
    desc: 'Честно говорим, сколько потребуется времени. План-график и прозрачные этапы.',
  },
];

export function WhyUsSection() {
  return (
    <section id="why" className="py-20 sm:py-28 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-primary-600 mb-4">
            Почему мы
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Опыт, фокус на UX, без обещаний «всё за 3 дня».
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {POINTS.map((point, i) => (
            <motion.div
              key={point.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100"
            >
              <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center mb-6">
                <point.icon className="text-primary-600" size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">{point.title}</h3>
              <p className="text-slate-600">{point.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
