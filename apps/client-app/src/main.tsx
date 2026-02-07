import React from 'react';
import ReactDOM from 'react-dom/client';
import { init } from '@telegram-apps/sdk';
import App from './App';
import './index.css';

init({ acceptCustomStyles: true });

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
