import { motion } from 'framer-motion';
import { Shield, FileCheck, RefreshCw } from 'lucide-react';

const POINTS = [
  {
    icon: Shield,
    title: 'Гарантии',
    desc: 'Исправление выявленных недочётов в рамках оговоренного периода после сдачи.',
  },
  {
    icon: FileCheck,
    title: 'Риски',
    desc: 'Минимизируем за счёт поэтапной оплаты, прозрачного плана и согласований на каждом этапе.',
  },
  {
    icon: RefreshCw,
    title: 'Надёжность',
    desc: 'Повторные попытки при сбоях синхронизации, защита от дублей, хранение заявок в своей базе.',
  },
];

export function GuaranteesSection() {
  return (
    <section id="guarantees" className="py-20 sm:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-primary-600 mb-4">
            Гарантии / риски / надёжность
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Что делаем, чтобы было надёжно.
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
              className="bg-slate-50 rounded-2xl p-8 border border-slate-100"
            >
              <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center mb-6">
                <point.icon className="text-emerald-600" size={24} />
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
