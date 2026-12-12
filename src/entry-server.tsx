import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { AppShell } from './App';
import type { SsrRouteData } from './ssr/SsrDataContext';

export function render(url: string, ssrData?: SsrRouteData | null): string {
  return renderToString(
    <StaticRouter location={url}>
      <AppShell initialSsrData={ssrData} />
    </StaticRouter>
  );
}
