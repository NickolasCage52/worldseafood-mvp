import { motion } from 'framer-motion';
import { ShoppingCart, Users, Warehouse } from 'lucide-react';

const STEPS = [
  {
    icon: ShoppingCart,
    title: 'Клиент',
    desc: 'Заходит в Telegram MiniApp, выбирает товары, заполняет заявку. Всё в одном месте.',
    color: 'primary',
  },
  {
    icon: Users,
    title: 'Менеджер',
    desc: 'Получает заявку в чат, меняет статус, добавляет комментарии, передаёт на склад.',
    color: 'accent',
  },
  {
    icon: Warehouse,
    title: 'Склад',
    desc: 'Получает структурированное сообщение, формирует отгрузку. Остатки синхронизируются с МойСклад.',
    color: 'emerald',
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="py-20 sm:py-28 bg-slate-50">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-primary-600 mb-4">
            Как это работает
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Простой поток: клиент → менеджер → склад. Без потерь и путаницы.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
              className="relative"
            >
              {i < STEPS.length - 1 && (
                <div className="hidden md:block absolute top-16 left-[calc(50%+48px)] w-[calc(100%-96px)] h-0.5 bg-primary-200" />
              )}
              <div className="bg-white rounded-2xl p-8 shadow-lg border border-slate-100 hover:shadow-xl transition">
                <div className="w-16 h-16 rounded-xl bg-primary-100 flex items-center justify-center mb-6">
                  <step.icon className="text-primary-600" size={28} />
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">{step.title}</h3>
                <p className="text-slate-600">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
