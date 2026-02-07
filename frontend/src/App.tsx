import { BrowserRouter } from 'react-router-dom';
import { Routes } from './router/routes';
import { SplashScreen } from '@/shared/components/SplashScreen';

export default function App() {
  return (
    <BrowserRouter basename="/worldseafood-mvp">
      <SplashScreen duration={900}>
        <Routes />
      </SplashScreen>
    </BrowserRouter>
  );
}
