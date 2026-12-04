import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { TranslatorContext, translate } from 'react-jhipster';
import { Route, Routes } from 'react-router';

import { fireEvent, waitFor } from '@testing-library/react';
import axios from 'axios';
import dayjs from 'dayjs';

import { fillForm, renderWithStore } from 'app/shared/util/test-utils';

import OperationRoutes from './index';

const apiUrl = 'api/operations';
const page = '/operation';
const related = { id: 22720, name: 'related', label: 'related' };
const sample: any = {
  ...{
    id: 13289,
    date: dayjs('2015-08-05T04:43'),
    description: 'yowza',
    amount: 13675.92,
  },
  id: 13822,
  bankAccount: related,
  labels: [related, related],
};
const sampleWithoutData = { id: 5986 };

const renderPage = (path = '') =>
  renderWithStore(
    <Routes>
      <Route path={`${page}/*`} element={<OperationRoutes />} />
      <Route path="/404" element={<div data-cy="notFound" />} />
    </Routes>,
    `${page}${path}`,
  );

const heading = () => document.querySelector('#operation-heading');

const observeIntersection = () => {
  const callbacks: IntersectionObserverCallback[] = [];
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      observe = vi.fn();
      unobserve = vi.fn();
      disconnect = vi.fn();
      constructor(callback: IntersectionObserverCallback) {
        callbacks.push(callback);
      }
    },
  );
  return () => callbacks.at(-1)!([{ isIntersecting: true } as IntersectionObserverEntry], {} as IntersectionObserver);
};

// The requests of the list, a search included, since the last clear of the mock.
const listUrls = () =>
  vi
    .mocked(axios.get)
    .mock.calls.map(([url]) => url)
    .filter(url => url === apiUrl || url.startsWith(`${apiUrl}?`) || url.startsWith(`${apiUrl}/_search?`));

const formValues = {
  ...sample,
  bankAccount: related.id,
};

const waitForForm = () =>
  waitFor(() => {
    expect(document.querySelector('#save-entity')).not.toBeNull();
    const selects = Array.from(document.querySelectorAll('form select'));
    expect(selects.every(select => select.querySelector('option:not([value=""])'))).toBe(true);
  });

describe('Operation screens', () => {
  let entities: unknown[];

  beforeEach(() => {
    entities = [sample, sampleWithoutData];
    vi.spyOn(axios, 'get').mockImplementation((url: string) => {
      const list = url === apiUrl || url.startsWith(`${apiUrl}?`) || url.startsWith(`${apiUrl}/_search`);
      const data = list ? [...entities] : url.startsWith(`${apiUrl}/`) ? sample : [related];
      return Promise.resolve({ data, headers: { 'x-total-count': '40', link: `<${apiUrl}?page=1>; rel="next"` } });
    });
    vi.spyOn(axios, 'post').mockResolvedValue({ data: sample });
    vi.spyOn(axios, 'put').mockResolvedValue({ data: sample });
    vi.spyOn(axios, 'delete').mockResolvedValue({ data: {} });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  beforeAll(() => {
    // The message of a validation is the one that tells it failed.
    TranslatorContext.registerTranslations('en', {});
    TranslatorContext.setLocale('en');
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

    it('should sort a new column ascending first, then the other way', async () => {
      const { container } = renderPage();
      await waitFor(() => expect(container.querySelectorAll('tbody tr')).toHaveLength(2));
      const column = () => [...container.querySelectorAll('th.hand')].at(-1)!;
      const lastSort = () => /sort=([^&]+)/.exec(vi.mocked(axios.get).mock.calls.at(-1)![0] as string)?.[1];

      fireEvent.click(column());
      await waitFor(() => expect(lastSort()).toMatch(/,asc$/));
      expect(lastSort()).not.toMatch(/^id,/);
      fireEvent.click(column());
      await waitFor(() => expect(lastSort()).toMatch(/,desc$/));
    });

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

    it('should load more entities when scrolled', async () => {
      const intersect = observeIntersection();
      const { container } = renderPage();
      await waitFor(() => expect(container.querySelectorAll('tbody tr')).not.toHaveLength(0));

      vi.spyOn(globalThis, 'scrollY', 'get').mockReturnValue(10);
      intersect();

      await waitFor(() => expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('page=1')));
    });

    it('should not load more entities without scrolling', async () => {
      const intersect = observeIntersection();
      const { container } = renderPage();
      await waitFor(() => expect(container.querySelectorAll('tbody tr')).not.toHaveLength(0));

      vi.spyOn(globalThis, 'scrollY', 'get').mockReturnValue(0);
      intersect();

      expect(axios.get).not.toHaveBeenCalledWith(expect.stringContaining('page=1'));
    });

    const scrollToSecondPage = async (container: HTMLElement) => {
      const intersect = observeIntersection();
      await waitFor(() => expect(container.querySelectorAll('tbody tr')).not.toHaveLength(0));
      vi.spyOn(globalThis, 'scrollY', 'get').mockReturnValue(10);
      intersect();
      await waitFor(() => expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('page=1')));
      vi.mocked(axios.get).mockClear();
    };

    it('should load the list once, by its first page', async () => {
      const { container } = renderPage();
      await waitFor(() => expect(container.querySelectorAll('tbody tr')).toHaveLength(2));

      expect(listUrls()).toEqual([expect.stringContaining('page=0')]);
    });

    it('should load the first page once when sorted after scrolling', async () => {
      const { container } = renderPage();
      await scrollToSecondPage(container);

      fireEvent.click(container.querySelector('th.hand')!);

      await waitFor(() => expect(listUrls()).not.toHaveLength(0));
      await waitFor(() => expect(container.querySelector('th.hand')).not.toBeNull());
      expect(listUrls()).toEqual([expect.stringContaining('page=0')]);
    });

    it('should refresh the list once, by its first page', async () => {
      const { container } = renderPage();
      await scrollToSecondPage(container);

      fireEvent.click(heading()!.querySelector('button')!);

      await waitFor(() => expect(listUrls()).not.toHaveLength(0));
      await waitFor(() => expect(container.querySelector('th.hand')).not.toBeNull());
      expect(listUrls()).toEqual([expect.stringContaining('page=0')]);
    });
  });

  describe('detail', () => {
    it('should show the entity', async () => {
      renderPage(`/${sample.id}`);

      await waitFor(() => expect(axios.get).toHaveBeenCalledWith(`${apiUrl}/${sample.id}`));
      await waitFor(() => expect(document.querySelector('[data-cy="operationDetailsHeading"]')).not.toBeNull());
    });

    it('should show an entity without data', async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: sampleWithoutData });
      const { container } = renderPage(`/${sampleWithoutData.id}`);

      await waitFor(() => expect(container.querySelector('dd')?.textContent).toContain(`${sampleWithoutData.id}`));
    });

    it('should leave for the page not found when the entity does not exist', async () => {
      vi.mocked(axios.get).mockRejectedValue(
        Object.assign(new Error('Not Found'), { isAxiosError: true, response: { status: 404, data: {} } }),
      );
      renderPage(`/${sample.id}`);

      await waitFor(() => expect(document.querySelector('[data-cy="notFound"]')).not.toBeNull());
    });
  });

  describe('update', () => {
    it('should leave for the page not found when the entity to update does not exist', async () => {
      const getEntities = vi.mocked(axios.get).getMockImplementation()!;
      vi.mocked(axios.get).mockImplementation((url: string, config?: object) =>
        url === `${apiUrl}/${sample.id}`
          ? Promise.reject(Object.assign(new Error('Not Found'), { isAxiosError: true, response: { status: 404, data: {} } }))
          : getEntities(url, config),
      );
      renderPage(`/${sample.id}/edit`);

      await waitFor(() => expect(document.querySelector('[data-cy="notFound"]')).not.toBeNull());
    });

    it('should update an entity', async () => {
      const { container } = renderPage(`/${sample.id}/edit`);
      await waitForForm();

      fillForm(container, formValues);
      fireEvent.click(container.querySelector('#save-entity')!);

      await waitFor(() => expect(axios.put).toHaveBeenCalledWith(`${apiUrl}/${sample.id}`, expect.anything()));
      await waitFor(() => expect(heading()).not.toBeNull());
    });

    it('should load the list once, by its first page, after an update', async () => {
      const { container } = renderPage(`/${sample.id}/edit`);
      await waitForForm();
      vi.mocked(axios.get).mockClear();

      fillForm(container, formValues);
      fireEvent.click(container.querySelector('#save-entity')!);

      await waitFor(() => expect(container.querySelectorAll('tbody tr')).not.toHaveLength(0));
      expect(listUrls()).toEqual([expect.stringContaining('page=0')]);
      expect(container.querySelectorAll('tbody tr')).toHaveLength(entities.length);
    });

    it('should not save a number that is not valid', async () => {
      const { container } = renderPage('/new');
      await waitForForm();

      fillForm(container, { ...formValues, amount: 'invalid' });
      fireEvent.click(container.querySelector('#save-entity')!);

      await waitFor(() => expect(container.querySelector('.invalid-feedback')).not.toBeNull());
      expect(axios.post).not.toHaveBeenCalled();
    });

    it('should not fill the fields of a new form that nobody filled', async () => {
      const { container } = renderPage('/new');
      await waitForForm();

      expect(container.querySelector<HTMLInputElement>('[name="date"]')!.value).toBe('');
    });

    const refuseField = () =>
      vi.mocked(axios.post).mockRejectedValue(
        Object.assign(new Error('Bad Request'), {
          isAxiosError: true,
          response: {
            status: 400,
            data: {
              type: 'https://www.jhipster.tech/problem/constraint-violation',
              message: 'error.validation',
              fieldErrors: [{ objectName: 'operation', field: 'date', message: 'is refused', code: 'Refused' }],
            },
          },
        }),
      );
    const saveRefusedField = async () => {
      const { container } = renderPage('/new');
      await waitForForm();

      fillForm(container, formValues);
      fireEvent.click(container.querySelector('#save-entity')!);

      await waitFor(() => expect(container.querySelector('[name="date"].is-invalid')).not.toBeNull());
      return container;
    };
    const refusedMessage = (container: HTMLElement) => container.querySelector('[name="date"] ~ .invalid-feedback')?.textContent;

    it('should mark the field the server refused', async () => {
      refuseField();
      const container = await saveRefusedField();

      expect(container.querySelectorAll('.is-invalid')).toHaveLength(1);
      expect(refusedMessage(container)).toBe('date: is refused');
    });

    it('should name the field the server refused by its translation', async () => {
      const locale = TranslatorContext.context.locale ?? 'en';
      TranslatorContext.registerTranslations('refused', { 'jhipsterSampleApplicationReactApp.operation.date': 'Translated' });
      TranslatorContext.setLocale('refused');
      try {
        refuseField();
        const container = await saveRefusedField();

        expect(refusedMessage(container)).toBe('Translated: is refused');
      } finally {
        TranslatorContext.setLocale(locale);
      }
    });

    it('should forget the error of the server once the field changes', async () => {
      refuseField();
      const container = await saveRefusedField();

      fireEvent.change(container.querySelector('[name="date"]')!, { target: { value: '' } });

      // The rules of the field show again, in the native language without translations.
      await waitFor(() => expect(refusedMessage(container)).toBe(translate('entity.validation.required')));
    });

    it('should mark the relationships the server refused', async () => {
      vi.mocked(axios.post).mockRejectedValue(
        Object.assign(new Error('Bad Request'), {
          isAxiosError: true,
          response: {
            status: 400,
            data: {
              type: 'https://www.jhipster.tech/problem/constraint-violation',
              message: 'error.validation',
              fieldErrors: [
                { objectName: 'operation', field: 'bankAccount', message: 'is refused', code: 'Refused' },
                { objectName: 'operation', field: 'labels', message: 'is refused', code: 'Refused' },
              ],
            },
          },
        }),
      );
      const { container } = renderPage('/new');
      await waitForForm();

      fillForm(container, formValues);
      fireEvent.click(container.querySelector('#save-entity')!);

      await waitFor(() => expect(container.querySelectorAll('.is-invalid')).toHaveLength(2));
      expect(container.querySelector('[name="bankAccount"].is-invalid')).not.toBeNull();
      expect(container.querySelector('[name="labels"].is-invalid')).not.toBeNull();
    });

    it('should create an entity', async () => {
      const { container } = renderPage('/new');
      await waitForForm();

      fillForm(container, formValues);
      fireEvent.click(container.querySelector('#save-entity')!);

      await waitFor(() => expect(axios.post).toHaveBeenCalledWith(apiUrl, expect.anything()));
      await waitFor(() => expect(heading()).not.toBeNull());
    });

    it('should load the list once, by its first page, after a creation', async () => {
      const { container } = renderPage('/new');
      await waitForForm();
      vi.mocked(axios.get).mockClear();

      fillForm(container, formValues);
      fireEvent.click(container.querySelector('#save-entity')!);

      await waitFor(() => expect(container.querySelectorAll('tbody tr')).not.toHaveLength(0));
      expect(listUrls()).toEqual([expect.stringContaining('page=0')]);
      expect(container.querySelectorAll('tbody tr')).toHaveLength(entities.length);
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

      await waitFor(() => expect(axios.delete).toHaveBeenCalledWith(`${apiUrl}/${sample.id}`));
      await waitFor(() => expect(document.querySelector('.modal-footer')).toBeNull());
      expect(heading()).not.toBeNull();
    });

    it('should load the list once, by its first page, after a deletion from the list', async () => {
      const { container } = renderPage();
      await waitFor(() => expect(document.querySelector('[data-cy="entityDeleteButton"]')).not.toBeNull());
      vi.mocked(axios.get).mockClear();
      entities = [sampleWithoutData];

      fireEvent.click(document.querySelector('[data-cy="entityDeleteButton"]')!);
      await waitFor(() => expect(document.querySelector('[data-cy="entityConfirmDeleteButton"]')).not.toBeNull());
      fireEvent.click(document.querySelector('[data-cy="entityConfirmDeleteButton"]')!);

      await waitFor(() => expect(listUrls()).not.toHaveLength(0));
      await waitFor(() => expect(container.querySelectorAll('tbody tr')).toHaveLength(1));
      expect(listUrls()).toEqual([expect.stringContaining('page=0')]);
    });

    it('should load the list once, by its first page, after a deletion from the detail', async () => {
      const { container } = renderPage(`/${sample.id}`);
      await waitFor(() => expect(document.querySelector('[data-cy="entityDeleteButton"]')).not.toBeNull());
      vi.mocked(axios.get).mockClear();

      fireEvent.click(document.querySelector('[data-cy="entityDeleteButton"]')!);
      await waitFor(() => expect(document.querySelector('[data-cy="entityConfirmDeleteButton"]')).not.toBeNull());
      fireEvent.click(document.querySelector('[data-cy="entityConfirmDeleteButton"]')!);

      await waitFor(() => expect(container.querySelectorAll('tbody tr')).not.toHaveLength(0));
      expect(listUrls()).toEqual([expect.stringContaining('page=0')]);
      expect(container.querySelectorAll('tbody tr')).toHaveLength(entities.length);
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
      renderPage(`/${sample.id}`);
      await waitFor(() => expect(document.querySelector('[data-cy="entityDeleteButton"]')).not.toBeNull());

      fireEvent.click(document.querySelector('[data-cy="entityDeleteButton"]')!);
      await waitFor(() => expect(document.querySelector('[data-cy="entityConfirmDeleteButton"]')).not.toBeNull());
      fireEvent.click(document.querySelector('[data-cy="entityConfirmDeleteButton"]')!);

      await waitFor(() => expect(axios.delete).toHaveBeenCalledWith(`${apiUrl}/${sample.id}`));
      await waitFor(() => expect(heading()).not.toBeNull());
    });

    it('should stay in the detail when cancelled there', async () => {
      renderPage(`/${sample.id}`);
      await waitFor(() => expect(document.querySelector('[data-cy="entityDeleteButton"]')).not.toBeNull());

      fireEvent.click(document.querySelector('[data-cy="entityDeleteButton"]')!);
      await waitFor(() => expect(document.querySelector('.modal-footer .btn-secondary')).not.toBeNull());
      fireEvent.click(document.querySelector('.modal-footer .btn-secondary')!);

      await waitFor(() => expect(document.querySelector('.modal-footer')).toBeNull());
      expect(document.querySelector('[data-cy="operationDetailsHeading"]')).not.toBeNull();
    });
  });
});
