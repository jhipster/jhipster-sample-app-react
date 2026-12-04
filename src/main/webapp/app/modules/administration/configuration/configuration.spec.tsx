import { describe, expect, it, vi } from 'vitest';

import { fireEvent, screen } from '@testing-library/react';

import { type ConfigurationSection } from 'app/shared/jhipster/configuration.model';
import { renderWithStore } from 'app/shared/util/test-utils';
import { administrationState } from '../admin-test-utils';
import { getConfiguration } from '../administration.reducer';

import ConfigurationPage from './configuration';

vi.mock('react-jhipster', async importOriginal => ({
  ...(await importOriginal<typeof import('react-jhipster')>()),
  translate: (key: string) => (key === 'known' ? 'Translated' : `translation-not-found[${key}]`),
}));
vi.mock('../administration.reducer', async importOriginal => ({
  ...(await importOriginal<typeof import('../administration.reducer')>()),
  getConfiguration: vi.fn(() => ({ type: 'test/getConfiguration' })),
}));

const sections: ConfigurationSection[] = [
  {
    label: { text: 'Beans', translationKey: 'known' },
    columns: [{ text: 'Prefix', translationKey: 'unknown' }, { text: 'Properties' }],
    rows: [
      { key: 'beta', properties: [{ key: 'name', value: 'app' }] },
      { key: 'alpha', value: 'plain' },
    ],
  },
];

const keys = () => Array.from(document.querySelectorAll('tbody tr td:first-child')).map(cell => cell.textContent);

describe('ConfigurationPage', () => {
  it('should load the configuration and render its sections', () => {
    renderWithStore(<ConfigurationPage />, '/', administrationState({ configuration: sections }));

    expect(getConfiguration).toHaveBeenCalled();
    expect(screen.getByText('Translated')).not.toBeNull();
    expect(screen.getByText(/Prefix/)).not.toBeNull();
    expect(screen.getByText('app')).not.toBeNull();
    expect(screen.getByText('plain')).not.toBeNull();
    expect(keys()).toEqual(['alpha', 'beta']);
  });

  it('should reverse the order and filter the rows', () => {
    renderWithStore(<ConfigurationPage />, '/', administrationState({ configuration: sections }));

    fireEvent.click(screen.getByText(/Prefix/));
    expect(keys()).toEqual(['beta', 'alpha']);

    fireEvent.change(document.querySelector('#search')!, { target: { value: 'ALP' } });
    expect(keys()).toEqual(['alpha']);
  });
});
