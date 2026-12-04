import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { JSX } from 'react';
import { TranslatorContext } from 'react-jhipster';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router';

import { configureStore } from '@reduxjs/toolkit';
import { render } from '@testing-library/react';
import { Provider } from 'react-redux';

import { Authority } from 'app/shared/jhipster/constants';

import PrivateRoute, { hasAnyAuthority } from './private-route';

const TestComp = () => <div>Test</div>;
const LoginComp = () => <div>Login{useLocation().search}</div>;

describe('private-route component', () => {
  beforeAll(() => {
    TranslatorContext.registerTranslations('en', {
      'error.http.403': 'You are not authorized to access this page.',
    });
  });

  const wrapper = (Elem: JSX.Element, authentication, initialEntries = ['/']) => {
    const store = configureStore({
      reducer: {
        authentication: () => authentication,
      },
    });
    return render(
      <Provider store={store}>
        <MemoryRouter initialEntries={initialEntries}>{Elem}</MemoryRouter>
      </Provider>,
    );
  };

  it('should throw error when falsy children are provided', () => {
    const originalError = console.error;
    console.error = vi.fn();
    expect(() =>
      wrapper(<PrivateRoute>{null}</PrivateRoute>, {
        isAuthenticated: true,
        sessionHasBeenFetched: true,
        account: {
          authorities: [],
        },
      }),
    ).toThrow(Error);
    console.error = originalError;
  });

  it('should render an error message when the user has no authorities', () => {
    const { container } = wrapper(
      <PrivateRoute>
        <TestComp />
      </PrivateRoute>,
      {
        isAuthenticated: true,
        sessionHasBeenFetched: true,
        account: {
          authorities: [],
        },
      },
    );
    expect(container.innerHTML).toMatch(/<div class="insufficient-authority"><div class="alert alert-danger">.*<\/div><\/div>/);
  });

  it('should render nothing before the session is fetched', () => {
    const { container } = wrapper(
      <PrivateRoute>
        <TestComp />
      </PrivateRoute>,
      {
        isAuthenticated: false,
        sessionHasBeenFetched: false,
        account: {},
      },
    );
    expect(container.innerHTML).toEqual('<div></div>');
  });

  it('should render a route for the component provided when authenticated', () => {
    const { container } = wrapper(
      <PrivateRoute>
        <TestComp />
      </PrivateRoute>,
      {
        isAuthenticated: true,
        sessionHasBeenFetched: true,
        account: {
          authorities: ['ADMIN'],
        },
      },
    );
    expect(container.innerHTML).toEqual('<div>Test</div>');
  });

  it('should redirect when not authenticated', () => {
    const { container } = wrapper(
      <Routes>
        <Route
          path="/"
          element={
            <PrivateRoute>
              <TestComp />
            </PrivateRoute>
          }
        />
        <Route path="/login" element={<div>Login</div>} />
      </Routes>,
      {
        isAuthenticated: false,
        sessionHasBeenFetched: true,
        account: {
          authorities: ['ADMIN'],
        },
      },
    );
    expect(container.innerHTML).not.toEqual('<div>Test</div>');
    expect(container.innerHTML).toEqual('<div>Login</div>');
  });

  it('should redirect to the login without the query of the page', () => {
    const { container } = wrapper(
      <Routes>
        <Route
          path="/"
          element={
            <PrivateRoute>
              <TestComp />
            </PrivateRoute>
          }
        />
        <Route path="/login" element={<LoginComp />} />
      </Routes>,
      { isAuthenticated: false, sessionHasBeenFetched: true, account: { authorities: ['ADMIN'] } },
      ['/?sort=id,asc'],
    );
    expect(container.innerHTML).toEqual('<div>Login</div>');
  });
});

describe('hasAnyAuthority', () => {
  it('should return false when authorities is invalid', () => {
    expect(hasAnyAuthority(undefined, [])).toBe(false);
    expect(hasAnyAuthority(null, [])).toBe(false);
    expect(hasAnyAuthority([], [])).toBe(false);
    expect(hasAnyAuthority([], [Authority.USER])).toBe(false);
  });

  it('should return true when authorities is valid and hasAnyAuthorities is empty', () => {
    expect(hasAnyAuthority([Authority.USER], [])).toBe(true);
  });

  it('should return true when authorities is valid and hasAnyAuthorities contains an authority', () => {
    expect(hasAnyAuthority([Authority.USER], [Authority.USER])).toBe(true);
    expect(hasAnyAuthority([Authority.USER, Authority.ADMIN], [Authority.USER])).toBe(true);
    expect(hasAnyAuthority([Authority.USER, Authority.ADMIN], [Authority.USER, Authority.ADMIN])).toBe(true);
    expect(hasAnyAuthority([Authority.USER, Authority.ADMIN], [Authority.USER, 'ROLEADMIN'])).toBe(true);
    expect(hasAnyAuthority([Authority.USER, Authority.ADMIN], [Authority.ADMIN])).toBe(true);
  });

  it('should return false when authorities is valid and hasAnyAuthorities does not contain an authority', () => {
    expect(hasAnyAuthority([Authority.USER], [Authority.ADMIN])).toBe(false);
    expect(hasAnyAuthority([Authority.USER, Authority.ADMIN], ['ROLE_USERSS'])).toBe(false);
    expect(hasAnyAuthority([Authority.USER, Authority.ADMIN], ['ROLEUSER', 'ROLEADMIN'])).toBe(false);
  });
});
