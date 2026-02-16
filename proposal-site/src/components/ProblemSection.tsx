import { motion } from 'framer-motion';
import { AlertTriangle, CheckCircle } from 'lucide-react';

export function ProblemSection() {
  return (
    <section id="problem" className="py-20 sm:py-28 bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl sm:text-4xl font-bold text-primary-600 mb-4">
            Проблема сейчас
          </h2>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Заявки размазаны по WhatsApp, звонкам, почте. Ничего не теряется — но и не контролируется.
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="rounded-2xl bg-red-50 border border-red-100 p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <AlertTriangle className="text-red-500" size={32} />
              <h3 className="text-xl font-bold text-red-800">Сейчас — хаос</h3>
            </div>
            <ul className="space-y-3 text-slate-700">
              <li>• Заявки в разных чатах и переписках</li>
              <li>• Кто-то ответил, кто-то нет — непонятно</li>
              <li>• Остатки и цены — в голове или в Excel</li>
              <li>• Нет единого потока «заявка → статус → склад»</li>
            </ul>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="rounded-2xl bg-emerald-50 border border-emerald-100 p-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <CheckCircle className="text-emerald-600" size={32} />
              <h3 className="text-xl font-bold text-emerald-800">Что меняется</h3>
            </div>
            <ul className="space-y-3 text-slate-700">
              <li>• Единая система заказов в Telegram</li>
              <li>• Видимый статус каждой заявки</li>
              <li>• Остатки и прайсы — из МойСклад</li>
              <li>• Менеджер → склад — без потерь</li>
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
