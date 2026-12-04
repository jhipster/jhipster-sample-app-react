import { describe, expect, it, vi } from 'vitest';
import { TranslatorContext } from 'react-jhipster';
import { Route, Routes } from 'react-router';

import { fireEvent, screen, waitFor } from '@testing-library/react';

import { initialState, login } from 'app/shared/reducers/authentication';
import { renderWithStore } from 'app/shared/util/test-utils';

import Login from './login';

vi.mock('app/shared/reducers/authentication', async importOriginal => ({
  ...(await importOriginal<typeof import('app/shared/reducers/authentication')>()),
  login: vi.fn(() => ({ type: 'test/login' })),
}));

const renderLogin = (authentication: Partial<typeof initialState> = {}) =>
  renderWithStore(
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/" element={<div id="home-page" />} />
    </Routes>,
    '/login',
    { authentication: { ...initialState, ...authentication } },
  );

describe('Login', () => {
  it('should render the login page', () => {
    renderLogin();

    expect(document.querySelector('[data-cy="loginTitle"]')).not.toBeNull();
    expect(document.querySelector('[data-cy="loginError"]')).toBeNull();
    expect(document.querySelector('[data-cy="sessionExpired"]')).toBeNull();
    expect(document.querySelector('.modal')).toBeNull();
  });

  it('should sign in with the credentials', async () => {
    const { container } = renderLogin();

    fireEvent.change(container.querySelector('[name="username"]')!, { target: { value: 'admin' } });
    fireEvent.change(container.querySelector('[name="password"]')!, { target: { value: 'secret' } });
    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => expect(login).toHaveBeenCalledWith(expect.objectContaining({ username: 'admin', password: 'secret' })));
  });

  it('should require the username and the password', async () => {
    const { container } = renderLogin();

    fireEvent.blur(container.querySelector('[name="username"]')!);
    fireEvent.blur(container.querySelector('[name="password"]')!);
    fireEvent.click(screen.getByRole('button'));

    await waitFor(() => expect(container.querySelectorAll('.invalid-feedback')).toHaveLength(2));
    expect(login).not.toHaveBeenCalled();
  });

  it('should tell when the sign in failed', () => {
    renderLogin({ loginError: true });

    expect(document.querySelector('[data-cy="loginError"]')).not.toBeNull();
  });

  it('should tell when the session expired', () => {
    renderLogin({ redirectMessage: 'login.messages.error.sessionExpired' });

    expect(document.querySelector('[data-cy="sessionExpired"]')).not.toBeNull();
  });

  it('should tell the message of the redirection', () => {
    TranslatorContext.registerTranslations('en', { 'login.messages.error.other': 'Another notice' });
    TranslatorContext.setLocale('en');
    renderLogin({ redirectMessage: 'login.messages.error.other' });

    expect(document.querySelector('[data-cy="sessionExpired"]')?.textContent).toBe('Another notice');
  });

  it('should leave the page once authenticated', () => {
    renderLogin({ isAuthenticated: true });

    expect(document.querySelector('#home-page')).not.toBeNull();
  });
});
