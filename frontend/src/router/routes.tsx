import { Routes as RRoutes, Route, Navigate } from 'react-router-dom';

// Client app
import { ClientLayout } from '@/apps/client/components/ClientLayout';
import { Home } from '@/apps/client/pages/Home';
import { Catalog } from '@/apps/client/pages/Catalog';
import { Product } from '@/apps/client/pages/Product';
import { Cart } from '@/apps/client/pages/Cart';
import { Checkout } from '@/apps/client/pages/Checkout';
import { Success } from '@/apps/client/pages/Success';
import { Delivery } from '@/apps/client/pages/Delivery';
import { Payment } from '@/apps/client/pages/Payment';

// Manager app (placeholder — база под 2-ю Mini App)
import { ManagerLayout } from '@/apps/manager/components/ManagerLayout';
import { Placeholder } from '@/apps/manager/pages/Placeholder';

export function Routes() {
  return (
    <RRoutes>
      <Route path="/client" element={<ClientLayout />}>
        <Route index element={<Catalog />} />
        <Route path="catalog" element={<Catalog />} />
        <Route path="home" element={<Home />} />
        <Route path="product/:id" element={<Product />} />
        <Route path="cart" element={<Cart />} />
        <Route path="delivery" element={<Delivery />} />
        <Route path="payment" element={<Payment />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="success" element={<Success />} />
      </Route>

      <Route path="/manager" element={<ManagerLayout />}>
        <Route index element={<Placeholder />} />
        <Route path="*" element={<Placeholder />} />
      </Route>

      <Route path="/" element={<Navigate to="/client" replace />} />
      <Route path="*" element={<Navigate to="/client" replace />} />
    </RRoutes>
  );
}
