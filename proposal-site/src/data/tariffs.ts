export type Coverage = 'full' | 'partial' | 'none';

export interface RequirementCoverage {
  requirementId: string;
  tariff1: Coverage;
  tariff2: Coverage;
  tariff3: Coverage;
}

export interface Tariff {
  id: string;
  name: string;
  subtitle: string;
  price: number;
  priceFormatted: string;
  duration: string;
  hoursPerWeek: string;
  paymentSchedule: string;
  payments: string[];
  includes: string[];
  excludes: string[];
}

export const TARIFFS: Tariff[] = [
  {
    id: 'min',
    name: 'Минимум',
    subtitle: 'Запуск системы заказов',
    price: 280_000,
    priceFormatted: '280 000 ₽',
    duration: '~8–10 недель',
    hoursPerWeek: '10–14 ч/нед',
    paymentSchedule: '2 платежа по 140 000 ₽ (старт / сдача)',
    payments: ['140 000 ₽ при старте', '140 000 ₽ при сдаче'],
    includes: [
      'Telegram MiniApp для клиентов (каталог 40–50 карточек, категории, поиск, фильтры, корзина, большая форма заявки)',
      'Telegram MiniApp для менеджеров (список заявок, статусы NEW→IN_PROGRESS→CONFIRMED→SENT→DONE/CANCELED, комментарии, кнопка «Сформировать сообщение на склад»)',
      'Уведомления: автоматическая отправка заявки менеджерам в Telegram в структурированном виде',
      'База/хранение: сохранение заявок и истории статусов',
    ],
    excludes: [
      'МойСклад (или только «заготовка» без полноценной синхронизации)',
      'Персональные цены по компаниям',
      'Предзаказы/учёт резерва',
      'Сайт-интеграция',
    ],
  },
  {
    id: 'mid',
    name: 'Средний',
    subtitle: 'Рабочая система + складские остатки',
    price: 480_000,
    priceFormatted: '480 000 ₽',
    duration: '~12–16 недель (3–4 месяца)',
    hoursPerWeek: '10–14 ч/нед',
    paymentSchedule: '3 платежа по 160 000 ₽ (старт / середина / финал)',
    payments: ['160 000 ₽ при старте', '160 000 ₽ в середине', '160 000 ₽ при финале'],
    includes: [
      'Всё из тарифа «Минимум»',
      'Интеграция с МойСклад: синхронизация товаров/остатков/цен, отображение в каталоге («в наличии / мало / под заказ»), защита от заказа сверх остатка',
      'Предзаказы: оформление позиций «под заказ/в пути», пояснение даты/условий',
      'Прайс-лист (лайт): удобный просмотр для менеджеров, экспорт xlsx/pdf, прайс-группы 3–5 уровней',
    ],
    excludes: [
      'Полный конструктор персональных цен «для каждого ресторана индивидуально»',
      'Калькулятор со сложными правилами по договорам',
      'Полноценная синхронизация на сайт',
    ],
  },
  {
    id: 'prem',
    name: 'Премиум',
    subtitle: 'Под ключ: 2 MiniApp + МойСклад + персональные прайсы + калькулятор + сайт',
    price: 620_000,
    priceFormatted: '620 000 ₽',
    duration: '~16–22 недели (4–5.5 месяцев)',
    hoursPerWeek: '10–14 ч/нед',
    paymentSchedule: '4 платежа по 155 000 ₽ (старт / 25% / 50% / финал)',
    payments: ['155 000 ₽ при старте', '155 000 ₽ на 25%', '155 000 ₽ на 50%', '155 000 ₽ при финале'],
    includes: [
      'Всё из тарифа «Средний»',
      'МойСклад — расширенная интеграция: надёжная синхронизация, создание документа из менеджерского приложения («Отправить на склад/в МойСклад»)',
      'Персональные прайсы: справочник компаний, привязка к прайс-правилам (прайс-группа / скидка / наценка / исключения), менеджер и клиент видят свои цены',
      'Калькулятор оптовых заказов: итог по правилам компании (скидки/наценки/ступени)',
      'Удобный прайс-лист для заказчиков в MiniApp: быстрый прайс по категориям, поиск, экспорт',
      'Сайт с тем же наполнением: выгрузка остатков/цен/прайса, единое наполнение с MiniApp',
    ],
    excludes: [],
  },
];

export const REQUIREMENTS: { id: string; label: string }[] = [
  { id: 'r1', label: 'Единая система заказов (не терять заявки, единый поток)' },
  { id: 'r2', label: 'Telegram MiniApp магазин с удобным каталогом и большой формой заявки' },
  { id: 'r3', label: 'Мгновенная отправка заявок менеджерам в чат' },
  { id: 'r4', label: 'Менеджерский контур (обработка, статусы, передача на склад)' },
  { id: 'r5', label: 'Интеграция с МойСклад (остатки, цены, товары; создание документа)' },
  { id: 'r6', label: 'Отображение остатков/прайса на сайте сразу (единый источник)' },
  { id: 'r7', label: 'Разные цены для разных компаний (договорённости)' },
  { id: 'r8', label: 'Предзаказы и учёт «в пути/на складе»' },
  { id: 'r9', label: 'Удобный прайс-лист для менеджеров и заказчиков' },
  { id: 'r10', label: 'Оптовый калькулятор для расчёта по правилам ресторана' },
  { id: 'r11', label: 'Максимально качественный UX/UI, «как продукт»' },
  { id: 'r12', label: 'План-график (дорожная карта) и прозрачные этапы' },
  { id: 'r13', label: 'Подготовка к масштабированию (новые категории, новые клиенты)' },
];

export const REQUIREMENT_COVERAGE: RequirementCoverage[] = [
  { requirementId: 'r1', tariff1: 'full', tariff2: 'full', tariff3: 'full' },
  { requirementId: 'r2', tariff1: 'full', tariff2: 'full', tariff3: 'full' },
  { requirementId: 'r3', tariff1: 'full', tariff2: 'full', tariff3: 'full' },
  { requirementId: 'r4', tariff1: 'full', tariff2: 'full', tariff3: 'full' },
  { requirementId: 'r5', tariff1: 'none', tariff2: 'full', tariff3: 'full' },
  { requirementId: 'r6', tariff1: 'none', tariff2: 'none', tariff3: 'full' },
  { requirementId: 'r7', tariff1: 'none', tariff2: 'partial', tariff3: 'full' },
  { requirementId: 'r8', tariff1: 'none', tariff2: 'full', tariff3: 'full' },
  { requirementId: 'r9', tariff1: 'partial', tariff2: 'full', tariff3: 'full' },
  { requirementId: 'r10', tariff1: 'none', tariff2: 'none', tariff3: 'full' },
  { requirementId: 'r11', tariff1: 'full', tariff2: 'full', tariff3: 'full' },
  { requirementId: 'r12', tariff1: 'full', tariff2: 'full', tariff3: 'full' },
  { requirementId: 'r13', tariff1: 'full', tariff2: 'full', tariff3: 'full' },
];
