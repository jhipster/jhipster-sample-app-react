import { beforeEach, describe, expect, it, vi } from 'vitest';

import { configureStore, createReducer } from '@reduxjs/toolkit';
import axios from 'axios';

import { AUTHENTICATION_TOKEN_KEY } from 'app/shared/jhipster/constants';
import authentication, {
  authError,
  authenticate,
  clearAuth,
  clearAuthentication,
  getAccount,
  getSession,
  initialState,
  login,
  logout,
  logoutSession,
} from 'app/shared/reducers/authentication';
import locale from 'app/shared/reducers/locale';

describe('Authentication reducer tests', () => {
  function isAccountEmpty(state): boolean {
    return Object.keys(state.account).length === 0;
  }

  describe('Common tests', () => {
    it('should return the initial state', () => {
      const toTest = authentication(undefined, { type: '' });
      expect(toTest).toMatchObject({
        loading: false,
        isAuthenticated: false,
        errorMessage: null, // Errors returned from server side
        loginSuccess: false,
        loginError: false, // Errors returned from server side
        redirectMessage: null,
      });
      expect(isAccountEmpty(toTest)).toBe(true);
    });
  });

  describe('Requests', () => {
    it('should detect a request', () => {
      expect(authentication(undefined, { type: authenticate.pending.type })).toMatchObject({
        loading: true,
      });
      expect(authentication(undefined, { type: getAccount.pending.type })).toMatchObject({
        loading: true,
      });
    });
  });

  describe('Success', () => {
    it('should detect a success on login', () => {
      const toTest = authentication(undefined, { type: authenticate.fulfilled.type });
      expect(toTest).toMatchObject({
        loading: false,
        loginError: false,
        loginSuccess: true,
      });
    });

    it('should detect a success on get session and be authenticated', () => {
      const payload = { data: { activated: true } };
      const toTest = authentication(undefined, { type: getAccount.fulfilled.type, payload });
      expect(toTest).toMatchObject({
        isAuthenticated: true,
        loading: false,
        account: payload.data,
      });
    });

    it('should detect a success on get session and not be authenticated', () => {
      const payload = { data: { activated: false } };
      const toTest = authentication(undefined, { type: getAccount.fulfilled.type, payload });
      expect(toTest).toMatchObject({
        isAuthenticated: false,
        loading: false,
        account: payload.data,
      });
    });
  });

  describe('Failure', () => {
    it('should detect a failure on login', () => {
      const error = { message: 'Something happened.' };
      const toTest = authentication(undefined, { type: authenticate.rejected.type, error });

      expect(toTest).toMatchObject({
        errorMessage: error.message,
        loginError: true,
      });
      expect(isAccountEmpty(toTest)).toBe(true);
    });

    it('should detect a failure', () => {
      const error = { message: 'Something happened.' };
      const toTest = authentication(undefined, { type: getAccount.rejected.type, error });

      expect(toTest).toMatchObject({
        loading: false,
        isAuthenticated: false,
        errorMessage: error.message,
      });
      expect(isAccountEmpty(toTest)).toBe(true);
    });
  });

  describe('Other cases', () => {
    it('should properly reset the current state when a logout is requested', () => {
      const toTest = authentication(undefined, logoutSession());
      expect(toTest).toMatchObject({
        loading: false,
        isAuthenticated: false,
        loginSuccess: false,
        loginError: false,
        errorMessage: null,
        redirectMessage: null,
      });
      expect(isAccountEmpty(toTest)).toBe(true);
    });

    it('should properly define an error message', () => {
      const message = 'redirect me please';
      const toTest = authentication(undefined, authError(message));
      expect(toTest).toMatchObject({
        loading: false,
        isAuthenticated: false,
        loginSuccess: false,
        loginError: false,
        errorMessage: null,
        redirectMessage: message,
      });
      expect(isAccountEmpty(toTest)).toBe(true);
    });

    it('should clear authentication', () => {
      const toTest = authentication({ ...initialState, isAuthenticated: true }, clearAuth());
      expect(toTest).toMatchObject({
        loading: false,
        isAuthenticated: false,
      });
    });
  });

  describe('Actions', () => {
    let store;

    const resolvedObject = { value: 'whatever' };
    const getState = vi.fn();
    const dispatch = vi.fn();
    const extra = {};
    beforeEach(() => {
      store = configureStore({
        reducer: (state = [], action) => [...state, action],
      });
      axios.get = vi.fn().mockResolvedValue(resolvedObject);
    });

    it('dispatches GET_SESSION_PENDING and GET_SESSION_FULFILLED actions', async () => {
      const result = await getAccount()(dispatch, getState, extra);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: getAccount.pending.type,
          meta: expect.objectContaining({ requestStatus: 'pending' }),
        }),
      );
      expect(getAccount.fulfilled.match(result)).toBe(true);
    });

    it('dispatches LOGOUT actions', async () => {
      await store.dispatch(logout());
      expect(store.getState()).toEqual([expect.any(Object), expect.objectContaining(logoutSession())]);
    });

    it('sets the language of the account on getSession', async () => {
      axios.get = vi.fn().mockResolvedValue({ data: { activated: true, langKey: 'en' } });
      const sessionStore = configureStore({
        reducer: { authentication, locale },
        preloadedState: { locale: { ...locale(undefined, { type: '' }), loadedKeys: ['en'] } },
      });

      sessionStore.dispatch(getSession());

      await vi.waitFor(() => expect(sessionStore.getState().locale.currentLocale).toBe('en'));
    });

    it('dispatches CLEAR_AUTH actions', async () => {
      await store.dispatch(clearAuthentication('message'));
      expect(store.getState()).toEqual([expect.any(Object), clearAuth()]);
    });

    it('keeps the expired session message on consecutive 401', () => {
      const sessionStore = configureStore({
        reducer: { authentication },
        preloadedState: { authentication: { ...initialState, isAuthenticated: true } },
      });

      sessionStore.dispatch(clearAuthentication('login.messages.error.sessionExpired'));
      // A later 401 of a session already cleared does not tell its own message.
      sessionStore.dispatch(clearAuthentication('login.messages.error.later'));

      expect(sessionStore.getState().authentication).toMatchObject({
        isAuthenticated: false,
        redirectMessage: 'login.messages.error.sessionExpired',
      });
    });

    it('tells that an authenticated session expired', () => {
      const dispatchSpy = vi.fn();
      clearAuthentication('message')(dispatchSpy, () => ({ authentication: { isAuthenticated: true } }));
      expect(dispatchSpy).toHaveBeenCalledWith(authError('message'));
    });

    it('dispatches LOGIN, GET_SESSION and SET_LOCALE success and request actions', async () => {
      const loginResponse = { headers: { authorization: 'auth' } };
      axios.post = vi.fn().mockResolvedValue(loginResponse);

      const result = await authenticate({ username: 'test', password: 'test' })(dispatch, getState, extra);

      expect(dispatch).toHaveBeenCalledWith(
        expect.objectContaining({
          type: authenticate.pending.type,
          meta: expect.objectContaining({ requestStatus: 'pending' }),
        }),
      );
      expect(authenticate.fulfilled.match(result)).toBe(true);
    });
  });
  describe('logout', () => {
    let store;
    const reducer = createReducer({ authentication: { account: { langKey: 'en' } } }, builder => {
      builder.addDefaultCase(() => {});
    });
    beforeEach(() => {
      store = configureStore({
        reducer,
      });
    });
    it('clears the session token on logout', async () => {
      const loginResponse = { headers: { authorization: 'Bearer TestToken' } };
      axios.post = vi.fn().mockResolvedValue(loginResponse);

      await store.dispatch(login({ username: 'test', password: 'test' }));
      expect(sessionStorage.getItem(AUTHENTICATION_TOKEN_KEY)).toBe('TestToken');
      expect(localStorage.getItem(AUTHENTICATION_TOKEN_KEY)).toBeNull();
      await store.dispatch(logout());
      expect(sessionStorage.getItem(AUTHENTICATION_TOKEN_KEY)).toBeNull();
      expect(localStorage.getItem(AUTHENTICATION_TOKEN_KEY)).toBeNull();
    });
    it('clears the local storage token on logout', async () => {
      const loginResponse = { headers: { authorization: 'Bearer TestToken' } };
      axios.post = vi.fn().mockResolvedValue(loginResponse);

      await store.dispatch(login({ username: 'user', password: 'user', rememberMe: true }));
      expect(sessionStorage.getItem(AUTHENTICATION_TOKEN_KEY)).toBeNull();
      expect(localStorage.getItem(AUTHENTICATION_TOKEN_KEY)).toBe('TestToken');
      await store.dispatch(logout());
      expect(sessionStorage.getItem(AUTHENTICATION_TOKEN_KEY)).toBeNull();
      expect(localStorage.getItem(AUTHENTICATION_TOKEN_KEY)).toBeNull();
    });
    it('keeps no token when the login does not give one', async () => {
      store = configureStore({
        reducer: createReducer({ authentication: { account: {} } }, builder => {
          builder.addDefaultCase(() => {});
        }),
      });
      axios.post = vi.fn().mockResolvedValue({ headers: {} });

      await store.dispatch(login({ username: 'test', password: 'test' }));
      expect(sessionStorage.getItem(AUTHENTICATION_TOKEN_KEY)).toBeNull();
      expect(localStorage.getItem(AUTHENTICATION_TOKEN_KEY)).toBeNull();
    });
  });
});
