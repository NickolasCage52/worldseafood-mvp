# World SeaFood — Frontend

Единый фронтенд с разделением на приложения: **клиентская** Mini App (каталог → корзина → заявка) и **менеджерская** (плейсхолдер под следующий этап).

## Запуск

```bash
cd frontend && npm i && npm run dev
```

Откроется [http://localhost:5173](http://localhost:5173).

## Маршруты

| Путь | Описание |
|------|----------|
| `/` | Редирект на `/client` |
| **Клиентская Mini App (готово)** | |
| `/client` | Главная: hero + категории |
| `/client/catalog` | Каталог: фильтры, поиск, сортировка, карточки, stepper + «В корзину», sticky bottom bar |
| `/client/product/:id` | Карточка товара |
| `/client/cart` | Корзина |
| `/client/checkout` | Оформление заявки (форма логистики + комментарий) |
| `/client/success` | Успех с номером заявки WS-XXXX |
| **Менеджерская Mini App (плейсхолдер)** | |
| `/manager` | Страница-заглушка «Менеджерская Mini App будет на следующем этапе» + кнопка «Перейти в клиентскую» |
| `/manager/*` | Тот же плейсхолдер — маршруты зарезервированы под 2-ю Mini App, не удалять |

## Стек

- React 18, TypeScript, Vite
- Tailwind CSS, компоненты в стиле shadcn (Button, Card, Input, Skeleton)
- Zustand (корзина, заказы)
- React Router 6
- Lucide React (иконки)

## Структура

```
frontend/src/
├── apps/
│   ├── client/           # Клиентская Mini App
│   │   ├── components/   # ClientLayout
│   │   └── pages/        # Home, Catalog, Product, Cart, Checkout, Success
│   └── manager/          # Менеджерская Mini App (плейсхолдер)
│       ├── components/  # ManagerLayout
│       └── pages/        # Placeholder
├── shared/
│   ├── components/      # QuantityStepper, ProductCard, CategoryCard, FiltersDrawer, toast
│   ├── lib/             # cn()
│   ├── mock/            # products, categories
│   ├── store/           # cart, orders (zustand)
│   ├── styles/          # globals.css
│   └── ui/              # Button, Card, Input, Skeleton
├── router/
│   └── routes.tsx
├── App.tsx
└── main.tsx
```

Сейчас все данные — моки (zustand + `shared/mock`). Подключение к backend — позже.
