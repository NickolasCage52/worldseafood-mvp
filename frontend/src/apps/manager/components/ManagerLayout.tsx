import { Outlet } from 'react-router-dom';

/**
 * Layout для менеджерской Mini App.
 * Пока только обёртка; позже — навигация, хедер и т.д.
 */
export function ManagerLayout() {
  return (
    <div className="min-h-screen bg-white">
      <Outlet />
    </div>
  );
}
