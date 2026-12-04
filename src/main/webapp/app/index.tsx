import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';

import AppComponent from 'app/app';
import setupAxiosInterceptors from 'app/config/axios-interceptor';
import { loadIcons } from 'app/config/icon-loader';
import getStore from 'app/config/store';
import { registerLocale } from 'app/config/translation';
import ErrorBoundary from 'app/shared/error/error-boundary';
import { clearAuthentication } from 'app/shared/reducers/authentication';

const store = getStore();
// Load the translations before rendering.
await registerLocale(store);

setupAxiosInterceptors(() => store.dispatch(clearAuthentication('login.messages.error.sessionExpired')));

loadIcons();

const rootEl = document.getElementById('root');
const root = createRoot(rootEl!);

root.render(
  <ErrorBoundary>
    <Provider store={store}>
      <AppComponent />
    </Provider>
  </ErrorBoundary>,
);
