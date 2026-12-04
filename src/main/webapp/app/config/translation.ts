import { Storage, TranslatorContext } from 'react-jhipster';

import { setLocale } from 'app/shared/reducers/locale';

TranslatorContext.setDefaultLocale('en');
TranslatorContext.setRenderInnerTextForMissingKeys(false);

export const languages: any = {
  en: { name: 'English' },
  // jhipster-needle-i18n-language-key-pipe - JHipster will add/remove languages in this object
};

export const locales = Object.keys(languages).sort();

/**
 * Sets the language the user chose, else the one of the browser or the native one: the one of the account, once logged in,
 * when the user chose none (getSession).
 */
export const registerLocale = (store): Promise<unknown> =>
  store.dispatch(
    setLocale([Storage.session.get('locale'), navigator.language].find(locale => locale && Object.hasOwn(languages, locale)) ?? 'en'),
  );
