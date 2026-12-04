import { Storage, TranslatorContext } from 'react-jhipster';

import axios, { type AxiosError } from 'axios';

import { getAuthenticationToken } from 'app/shared/auth/authentication-token';

const TIMEOUT = 1 * 60 * 1000;
axios.defaults.timeout = TIMEOUT;
axios.defaults.baseURL = SERVER_API_URL;

const setupAxiosInterceptors = onUnauthenticated => {
  const onRequestSuccess = config => {
    if (config.headers) {
      // The server answers in the language of the application.
      config.headers['Accept-Language'] = TranslatorContext.context.locale || Storage.session.get('locale', 'en');
    }
    const token = getAuthenticationToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  };
  const onResponseSuccess = response => response;
  const onResponseError = (err: AxiosError) => {
    const status = err.status ?? err.response?.status ?? 0;
    if (status === 401) {
      onUnauthenticated();
    }
    return Promise.reject(err);
  };
  axios.interceptors.request.use(onRequestSuccess);
  axios.interceptors.response.use(onResponseSuccess, onResponseError);
};

export default setupAxiosInterceptors;
