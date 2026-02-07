import { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useLaunchParams } from '@telegram-apps/sdk-react';
import { api, setToken } from './api';
import Catalog from './pages/Catalog';
import ProductPage from './pages/ProductPage';
import Cart from './pages/Cart';
import OrderSuccess from './pages/OrderSuccess';
import Orders from './pages/Orders';
import OrderDetail from './pages/OrderDetail';

export default function App() {
  const launchParams = useLaunchParams();
  const [authReady, setAuthReady] = useState(false);
  const [authFailed, setAuthFailed] = useState(false);

  useEffect(() => {
    const raw = (window as unknown as { Telegram?: { WebApp?: { initData: string } } }).Telegram?.WebApp?.initData;
    const data = raw || launchParams?.initDataRaw;
    if (!data) {
      setAuthFailed(true);
      setAuthReady(true);
      return;
    }
    api.auth
      .telegram(data)
      .then((r) => {
        setToken(r.accessToken);
        setAuthReady(true);
      })
      .catch(() => {
        setAuthFailed(true);
        setAuthReady(true);
      });
  }, [launchParams?.initDataRaw]);

  if (!authReady) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <p>Загрузка…</p>
      </div>
    );
  }
  if (authFailed) {
    return (
      <div style={{ padding: 24, textAlign: 'center' }}>
        <p>Откройте приложение из Telegram.</p>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Catalog />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/order/success/:id" element={<OrderSuccess />} />
        <Route path="/orders" element={<Orders />} />
        <Route path="/orders/:id" element={<OrderDetail />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
