import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Route, Routes } from 'react-router';

import { fireEvent, waitFor } from '@testing-library/react';
import axios from 'axios';

import { fillForm, renderWithStore } from 'app/shared/util/test-utils';

import AuthorityRoutes from './index';

const apiUrl = 'api/authorities';
const page = '/admin/authority';
const sample: any = {
  ...{
    name: '13e08196-c7f7-4f05-9df5-047fea2afaa7',
  },
  name: '572a7ecc-bf76-43f4-8026-46b42fba586d',
};
const sampleWithoutData = { name: 'c56c1cf7-aca8-48fe-ad81-eeebbf872cb1' };

const renderPage = (path = '') =>
  renderWithStore(
    <Routes>
      <Route path={`${page}/*`} element={<AuthorityRoutes />} />
      <Route path="/404" element={<div data-cy="notFound" />} />
    </Routes>,
    `${page}${path}`,
  );

const heading = () => document.querySelector('#authority-heading');

const formValues = {
  ...sample,
};

const waitForForm = () =>
  waitFor(() => {
    expect(document.querySelector('#save-entity')).not.toBeNull();
    const selects = Array.from(document.querySelectorAll('form select'));
    expect(selects.every(select => select.querySelector('option:not([value=""])'))).toBe(true);
  });

describe('Authority screens', () => {
  let entities: unknown[];

  beforeEach(() => {
    entities = [sample, sampleWithoutData];
    vi.spyOn(axios, 'get').mockImplementation((url: string) => {
      const list = url === apiUrl || url.startsWith(`${apiUrl}?`) || url.startsWith(`${apiUrl}/_search`);
      const data = list ? [...entities] : url.startsWith(`${apiUrl}/`) ? sample : [];
      return Promise.resolve({ data, headers: { 'x-total-count': '40', link: `<${apiUrl}?page=1>; rel="next"` } });
    });
    vi.spyOn(axios, 'post').mockResolvedValue({ data: sample });
    vi.spyOn(axios, 'put').mockResolvedValue({ data: sample });
    vi.spyOn(axios, 'delete').mockResolvedValue({ data: {} });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe('list', () => {
    it('should show the entities', async () => {
      const { container } = renderPage();

      await waitFor(() => expect(container.querySelectorAll('tbody tr')).toHaveLength(2));
    });

    it('should tell when there are no entities', async () => {
      entities = [];
      const { container } = renderPage();

      await waitFor(() => expect(container.querySelector('.alert-warning')).not.toBeNull());
    });

    it('should sort by each column in both directions', async () => {
      const { container } = renderPage();
      await waitFor(() => expect(container.querySelectorAll('tbody tr')).toHaveLength(2));

      const columns = () => container.querySelectorAll('th.hand');
      const count = columns().length;
      const sortBy = async (index: number) => {
        const calls = vi.mocked(axios.get).mock.calls.length;
        fireEvent.click(columns()[index]);
        await waitFor(() => expect(vi.mocked(axios.get).mock.calls.length).toBeGreaterThan(calls));
        await waitFor(() => expect(columns()).toHaveLength(count));
      };

      for (let index = 0; index < count; index++) {
        await sortBy(index);
      }
      await sortBy(0);
      await sortBy(0);
      entities.reverse();
      await sortBy(0);
      await sortBy(0);
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('sort='));
    }, 30_000);

    it('should accept the sort of the location', async () => {
      const { container } = renderPage('?page=1&sort=other,asc');

      await waitFor(() => expect(container.querySelectorAll('tbody tr')).toHaveLength(2));
      expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('sort=other,asc'));
    });

    it('should refresh the list', async () => {
      const { container } = renderPage();
      await waitFor(() => expect(container.querySelectorAll('tbody tr')).toHaveLength(2));
      const calls = vi.mocked(axios.get).mock.calls.length;

      fireEvent.click(heading()!.querySelector('button')!);

      await waitFor(() => expect(vi.mocked(axios.get).mock.calls.length).toBeGreaterThan(calls));
    });
  });

  describe('detail', () => {
    it('should show the entity', async () => {
      renderPage(`/${sample.name}`);

      await waitFor(() => expect(axios.get).toHaveBeenCalledWith(`${apiUrl}/${sample.name}`));
      await waitFor(() => expect(document.querySelector('[data-cy="authorityDetailsHeading"]')).not.toBeNull());
    });

    it('should show an entity without data', async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: sampleWithoutData });
      const { container } = renderPage(`/${sampleWithoutData.name}`);

      await waitFor(() => expect(container.querySelector('dd')?.textContent).toContain(`${sampleWithoutData.name}`));
    });

    it('should leave for the page not found when the entity does not exist', async () => {
      vi.mocked(axios.get).mockRejectedValue(
        Object.assign(new Error('Not Found'), { isAxiosError: true, response: { status: 404, data: {} } }),
      );
      renderPage(`/${sample.name}`);

      await waitFor(() => expect(document.querySelector('[data-cy="notFound"]')).not.toBeNull());
    });
  });

  describe('update', () => {
    it('should leave for the page not found when the entity to update does not exist', async () => {
      const getEntities = vi.mocked(axios.get).getMockImplementation()!;
      vi.mocked(axios.get).mockImplementation((url: string, config?: object) =>
        url === `${apiUrl}/${sample.name}`
          ? Promise.reject(Object.assign(new Error('Not Found'), { isAxiosError: true, response: { status: 404, data: {} } }))
          : getEntities(url, config),
      );
      renderPage(`/${sample.name}/edit`);

      await waitFor(() => expect(document.querySelector('[data-cy="notFound"]')).not.toBeNull());
    });

    it('should update an entity', async () => {
      const { container } = renderPage(`/${sample.name}/edit`);
      await waitForForm();

      fillForm(container, formValues);
      fireEvent.click(container.querySelector('#save-entity')!);

      await waitFor(() => expect(axios.put).toHaveBeenCalledWith(`${apiUrl}/${sample.name}`, expect.anything()));
      await waitFor(() => expect(heading()).not.toBeNull());
    });

    it('should create an entity', async () => {
      const { container } = renderPage('/new');
      await waitForForm();

      fillForm(container, formValues);
      fireEvent.click(container.querySelector('#save-entity')!);

      await waitFor(() => expect(axios.post).toHaveBeenCalledWith(apiUrl, expect.anything()));
      await waitFor(() => expect(heading()).not.toBeNull());
    });
  });

  describe('delete', () => {
    it('should delete the entity from the list', async () => {
      entities = [sample];
      renderPage();
      await waitFor(() => expect(document.querySelector('[data-cy="entityDeleteButton"]')).not.toBeNull());

      fireEvent.click(document.querySelector('[data-cy="entityDeleteButton"]')!);
      await waitFor(() => expect(document.querySelector('[data-cy="entityConfirmDeleteButton"]')).not.toBeNull());
      fireEvent.click(document.querySelector('[data-cy="entityConfirmDeleteButton"]')!);

      await waitFor(() => expect(axios.delete).toHaveBeenCalledWith(`${apiUrl}/${sample.name}`));
      await waitFor(() => expect(document.querySelector('.modal-footer')).toBeNull());
      expect(heading()).not.toBeNull();
    });

    it('should stay in the list when cancelled there', async () => {
      entities = [sample];
      renderPage();
      await waitFor(() => expect(document.querySelector('[data-cy="entityDeleteButton"]')).not.toBeNull());

      fireEvent.click(document.querySelector('[data-cy="entityDeleteButton"]')!);
      await waitFor(() => expect(document.querySelector('.modal-footer .btn-secondary')).not.toBeNull());
      fireEvent.click(document.querySelector('.modal-footer .btn-secondary')!);

      await waitFor(() => expect(document.querySelector('.modal-footer')).toBeNull());
      expect(heading()).not.toBeNull();
      expect(axios.delete).not.toHaveBeenCalled();
    });

    it('should delete the entity from the detail and go back to the list', async () => {
      renderPage(`/${sample.name}`);
      await waitFor(() => expect(document.querySelector('[data-cy="entityDeleteButton"]')).not.toBeNull());

      fireEvent.click(document.querySelector('[data-cy="entityDeleteButton"]')!);
      await waitFor(() => expect(document.querySelector('[data-cy="entityConfirmDeleteButton"]')).not.toBeNull());
      fireEvent.click(document.querySelector('[data-cy="entityConfirmDeleteButton"]')!);

      await waitFor(() => expect(axios.delete).toHaveBeenCalledWith(`${apiUrl}/${sample.name}`));
      await waitFor(() => expect(heading()).not.toBeNull());
    });

    it('should stay in the detail when cancelled there', async () => {
      renderPage(`/${sample.name}`);
      await waitFor(() => expect(document.querySelector('[data-cy="entityDeleteButton"]')).not.toBeNull());

      fireEvent.click(document.querySelector('[data-cy="entityDeleteButton"]')!);
      await waitFor(() => expect(document.querySelector('.modal-footer .btn-secondary')).not.toBeNull());
      fireEvent.click(document.querySelector('.modal-footer .btn-secondary')!);

      await waitFor(() => expect(document.querySelector('.modal-footer')).toBeNull());
      expect(document.querySelector('[data-cy="authorityDetailsHeading"]')).not.toBeNull();
    });
  });
});
