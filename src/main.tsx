import { PaxProvider, ThemeProvider } from '@/state';
import React from 'react';
import ReactDOM from 'react-dom/client';

import App from './App.tsx';
import { TooltipProvider } from './components/ui/tooltip.tsx';
import { installDemo } from './demo/installDemo';
import { isDemo } from './demo/isDemo';
import './index.css';

if (isDemo) installDemo();

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ThemeProvider>
      <PaxProvider>
        <TooltipProvider>
          <App />
        </TooltipProvider>
      </PaxProvider>
    </ThemeProvider>
  </React.StrictMode>,
);
