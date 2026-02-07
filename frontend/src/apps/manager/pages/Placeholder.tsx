import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/shared/ui/card';
import { ClipboardList } from 'lucide-react';

/**
 * Заглушка менеджерской Mini App.
 * Не удалять — база под 2-ю Mini App (список заявок, статусы, отправка в МойСклад и т.д.).
 */
export function Placeholder() {
  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-6 py-12">
      <Card className="w-full max-w-sm text-center shadow-card">
        <CardContent className="p-8">
          <div className="mb-6 flex justify-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-100 text-primary">
              <ClipboardList className="h-8 w-8" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-gray-900">Менеджерская Mini App</h1>
          <p className="mt-3 text-gray-600">
            Будет доступна на следующем этапе: входящие заявки, статусы, правки, отправка в МойСклад, комментарии и лог.
          </p>
          <Link
            to="/client"
            className="mt-6 flex h-12 w-full items-center justify-center rounded-xl bg-primary font-medium text-white"
          >
            Перейти в клиентскую
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
