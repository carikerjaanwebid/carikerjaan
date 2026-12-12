import { StrictMode } from 'react';
import { createRoot, hydrateRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { AppShell } from './App';
import { readInitialWindowSsrData } from './ssr/SsrDataContext';
import './index.css';

const rootElement = document.getElementById('root')!;
const initialSsrData = readInitialWindowSsrData();
const appTree = (
  <StrictMode>
    <BrowserRouter>
      <AppShell initialSsrData={initialSsrData} />
    </BrowserRouter>
  </StrictMode>
);

if (rootElement.hasChildNodes() && rootElement.innerHTML.trim().length > 0) {
  hydrateRoot(rootElement, appTree);
} else {
  createRoot(rootElement).render(appTree);
}
