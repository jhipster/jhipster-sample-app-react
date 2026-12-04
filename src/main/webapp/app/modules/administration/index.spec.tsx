import { describe, expect, it, vi } from 'vitest';
import { Route, Routes } from 'react-router';

import { renderWithStore } from 'app/shared/util/test-utils';

import { administrationState } from './admin-test-utils';

import AdministrationRoutes from './index';

vi.mock('./administration.reducer', async importOriginal => ({
  ...(await importOriginal<typeof import('./administration.reducer')>()),
  getConfiguration: vi.fn(() => ({ type: 'test/getConfiguration' })),
  getLoggers: vi.fn(() => ({ type: 'test/getLoggers' })),
  getSystemHealth: vi.fn(() => ({ type: 'test/getSystemHealth' })),
  getSystemMetrics: vi.fn(() => ({ type: 'test/getSystemMetrics' })),
}));

const renderPage = (path: string) =>
  renderWithStore(
    <Routes>
      <Route path="/admin/*" element={<AdministrationRoutes />} />
    </Routes>,
    `/admin/${path}`,
    administrationState(),
  );

describe('AdministrationRoutes', () => {
  it.each([
    ['health', '#health-page-heading'],
    ['metrics', '#metrics-page-heading'],
    ['configuration', '#configuration-page-heading'],
    ['logs', '#logs-page-heading'],
    ['docs', 'iframe'],
  ])('should render the %s screen', (path, selector) => {
    renderPage(path);

    expect(document.querySelector(selector)).not.toBeNull();
  });
});
