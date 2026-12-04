import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { TranslatorContext } from 'react-jhipster';
import { Route, Routes } from 'react-router';

import { fireEvent, screen, waitFor } from '@testing-library/react';
import axios from 'axios';
import dayjs from 'dayjs';

import { fillForm, renderWithStore } from 'app/shared/util/test-utils';

import UserManagementRoutes from './index';

const apiUrl = 'api/admin/users';
const page = '/admin/user-management';
const related = { name: '572a7ecc-bf76-43f4-8026-46b42fba586d' };
const sample: any = {
  ...{
    id: 26558,
    login: 'Brisa72',
    firstName: 'Lorena',
    lastName: 'Bode',
    email: 'Rylan_Altenwerth65@hotmail.com',
    activated: false,
    langKey: 'en',
    imageUrl: 'as vastly than',
    createdBy: 'out absentmindedly',
    createdDate: dayjs('2019-12-21T16:41'),
    lastModifiedBy: 'but sour sympathetically',
    lastModifiedDate: dayjs('2019-12-21T12:35'),
  },
  login: 'Ozella.Kertzmann',
  activated: true,
  authorities: [related.name],
};
const sampleWithoutData = { login: 'Anya.Schiller33' };

const renderPage = (path = '') =>
  renderWithStore(
    <Routes>
      <Route path={`${page}/*`} element={<UserManagementRoutes />} />
      <Route path="/404" element={<div data-cy="notFound" />} />
    </Routes>,
    `${page}${path}`,
    { authentication: { account: { login: 'current' } } },
  );

const heading = () => document.querySelector('#user-management-heading');

const formValues = {
  ...sample,
};

const waitForForm = () =>
  waitFor(() => {
    expect(document.querySelector('#save-entity')).not.toBeNull();
    const selects = Array.from(document.querySelectorAll('form select'));
    expect(selects.every(select => select.querySelector('option:not([value=""])'))).toBe(true);
  });

describe('UserManagement screens', () => {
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

    it('should toggle the activation of a user', async () => {
      entities = [
        { ...sample, activated: true },
        { ...sampleWithoutData, activated: false },
      ];
      const { container } = renderPage();
      await waitFor(() => expect(container.querySelectorAll('tbody tr')).toHaveLength(2));

      fireEvent.click(container.querySelector('tbody .btn-success')!);

      await waitFor(() => expect(axios.put).toHaveBeenCalledWith(expect.anything(), expect.objectContaining({ activated: false })));
    });

    it('should disable the deletion of the current user only', async () => {
      entities = [
        { ...sample, login: 'current' },
        { ...sampleWithoutData, login: 'other' },
      ];
      const { container } = renderPage();
      await waitFor(() => expect(container.querySelectorAll('tbody tr')).toHaveLength(2));

      const [currentUser, otherUser] = Array.from(container.querySelectorAll('[data-cy="entityDeleteButton"]'));
      expect(currentUser.hasAttribute('disabled')).toBe(true);
      expect(otherUser.hasAttribute('disabled')).toBe(false);
    });

    it('should change the page', async () => {
      const { container } = renderPage();
      await waitFor(() => expect(container.querySelector('.pagination')).not.toBeNull());

      fireEvent.click(screen.getByText('2'));

      await waitFor(() => expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('page=1')));
    });

    it('should show the first page of a new sort', async () => {
      const { container } = renderPage('?page=2&sort=id,asc');
      await waitFor(() => expect(axios.get).toHaveBeenCalledWith(expect.stringContaining('page=1')));

      fireEvent.click([...container.querySelectorAll('th.hand')].at(-1)!);

      await waitFor(() => expect(vi.mocked(axios.get).mock.calls.at(-1)![0]).toContain('page=0'));
    });
  });

  describe('detail', () => {
    it('should show the entity', async () => {
      renderPage(`/${sample.login}`);

      await waitFor(() => expect(axios.get).toHaveBeenCalledWith(`${apiUrl}/${sample.login}`));
      await waitFor(() => expect(document.querySelector('[data-cy="userManagementDetailsHeading"]')).not.toBeNull());
    });

    it('should show an entity without data', async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: sampleWithoutData });
      const { container } = renderPage(`/${sampleWithoutData.login}`);

      await waitFor(() => expect(container.querySelector('dd')?.textContent).toContain(`${sampleWithoutData.login}`));
    });

    it('should leave for the page not found when the entity does not exist', async () => {
      vi.mocked(axios.get).mockRejectedValue(
        Object.assign(new Error('Not Found'), { isAxiosError: true, response: { status: 404, data: {} } }),
      );
      renderPage(`/${sample.login}`);

      await waitFor(() => expect(document.querySelector('[data-cy="notFound"]')).not.toBeNull());
    });

    it('should show an activated user', async () => {
      vi.mocked(axios.get).mockResolvedValue({ data: { ...sample, activated: true } });
      const { container } = renderPage(`/${sample.login}`);

      await waitFor(() => expect(container.querySelector('dl')?.textContent).toContain('true'));
    });
  });

  describe('update', () => {
    it('should leave for the page not found when the entity to update does not exist', async () => {
      const getEntities = vi.mocked(axios.get).getMockImplementation()!;
      vi.mocked(axios.get).mockImplementation((url: string, config?: object) =>
        url === `${apiUrl}/${sample.login}`
          ? Promise.reject(Object.assign(new Error('Not Found'), { isAxiosError: true, response: { status: 404, data: {} } }))
          : getEntities(url, config),
      );
      renderPage(`/${sample.login}/edit`);

      await waitFor(() => expect(document.querySelector('[data-cy="notFound"]')).not.toBeNull());
    });

    it('should update an entity', async () => {
      const { container } = renderPage(`/${sample.login}/edit`);
      await waitForForm();

      fillForm(container, formValues);
      fireEvent.click(container.querySelector('#save-entity')!);

      await waitFor(() => expect(axios.put).toHaveBeenCalledWith(`${apiUrl}/${sample.login}`, expect.anything()));
      await waitFor(() => expect(heading()).not.toBeNull());
    });

    it('should not save an invalid email', async () => {
      const { container } = renderPage('/new');
      await waitForForm();

      fillForm(container, { ...formValues, email: 'invalid' });
      fireEvent.click(container.querySelector('#save-entity')!);

      await waitFor(() => expect(container.querySelector('.invalid-feedback')).not.toBeNull());
      expect(axios.post).not.toHaveBeenCalled();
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
              fieldErrors: [{ objectName: 'userManagement', field: 'firstName', message: 'is refused', code: 'Refused' }],
            },
          },
        }),
      );
    const saveRefusedField = async () => {
      const { container } = renderPage('/new');
      await waitForForm();

      fillForm(container, formValues);
      fireEvent.click(container.querySelector('#save-entity')!);

      await waitFor(() => expect(container.querySelector('[name="firstName"].is-invalid')).not.toBeNull());
      return container;
    };
    const refusedMessage = (container: HTMLElement) => container.querySelector('[name="firstName"] ~ .invalid-feedback')?.textContent;

    it('should mark the field the server refused', async () => {
      refuseField();
      const container = await saveRefusedField();

      expect(container.querySelectorAll('.is-invalid')).toHaveLength(1);
      expect(refusedMessage(container)).toBe('firstName: is refused');
    });

    it('should name the field the server refused by its translation', async () => {
      const locale = TranslatorContext.context.locale ?? 'en';
      TranslatorContext.registerTranslations('refused', { 'userManagement.firstName': 'Translated' });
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

      fireEvent.change(container.querySelector('[name="firstName"]')!, { target: { value: '' } });

      await waitFor(() => expect(container.querySelector('[name="firstName"].is-invalid')).toBeNull());
      expect(refusedMessage(container)).toBeUndefined();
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
              fieldErrors: [{ objectName: 'userManagement', field: 'authorities', message: 'is refused', code: 'Refused' }],
            },
          },
        }),
      );
      const { container } = renderPage('/new');
      await waitForForm();

      fillForm(container, formValues);
      fireEvent.click(container.querySelector('#save-entity')!);

      await waitFor(() => expect(container.querySelectorAll('.is-invalid')).toHaveLength(1));
      expect(container.querySelector('[name="authorities"].is-invalid')).not.toBeNull();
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

      await waitFor(() => expect(axios.delete).toHaveBeenCalledWith(`${apiUrl}/${sample.login}`));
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
      renderPage(`/${sample.login}`);
      await waitFor(() => expect(document.querySelector('[data-cy="entityDeleteButton"]')).not.toBeNull());

      fireEvent.click(document.querySelector('[data-cy="entityDeleteButton"]')!);
      await waitFor(() => expect(document.querySelector('[data-cy="entityConfirmDeleteButton"]')).not.toBeNull());
      fireEvent.click(document.querySelector('[data-cy="entityConfirmDeleteButton"]')!);

      await waitFor(() => expect(axios.delete).toHaveBeenCalledWith(`${apiUrl}/${sample.login}`));
      await waitFor(() => expect(heading()).not.toBeNull());
    });

    it('should stay in the detail when cancelled there', async () => {
      renderPage(`/${sample.login}`);
      await waitFor(() => expect(document.querySelector('[data-cy="entityDeleteButton"]')).not.toBeNull());

      fireEvent.click(document.querySelector('[data-cy="entityDeleteButton"]')!);
      await waitFor(() => expect(document.querySelector('.modal-footer .btn-secondary')).not.toBeNull());
      fireEvent.click(document.querySelector('.modal-footer .btn-secondary')!);

      await waitFor(() => expect(document.querySelector('.modal-footer')).toBeNull());
      expect(document.querySelector('[data-cy="userManagementDetailsHeading"]')).not.toBeNull();
    });
  });
});
