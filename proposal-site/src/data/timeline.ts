export interface TimelineStep {
  id: number;
  title: string;
  description: string;
}

export const TIMELINE_STEPS: TimelineStep[] = [
  {
    id: 1,
    title: 'Аналитика и согласование',
    description: 'Уточнение требований, приоритетов, согласование этапов и сроков.',
  },
  {
    id: 2,
    title: 'Проектирование',
    description: 'Архитектура системы, структура данных, интеграции с МойСклад.',
  },
  {
    id: 3,
    title: 'Разработка MVP',
    description: 'Клиентская MiniApp, менеджерская MiniApp, база заявок, уведомления.',
  },
  {
    id: 4,
    title: 'Интеграции и расширения',
    description: 'МойСклад, прайсы, предзаказы (в зависимости от тарифа).',
  },
  {
    id: 5,
    title: 'Тестирование и запуск',
    description: 'Доработки, обучение, передача в эксплуатацию.',
  },
];
