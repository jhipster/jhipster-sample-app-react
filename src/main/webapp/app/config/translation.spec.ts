import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Storage } from 'react-jhipster';

import { setLocale } from 'app/shared/reducers/locale';

import { locales, registerLocale } from './translation';

vi.mock('app/shared/reducers/locale', () => ({ setLocale: vi.fn((locale: string) => ({ type: 'locale/setLocale', payload: locale })) }));

describe('registerLocale', () => {
  // A language of the application other than the native one, the one of the browser in the tests.
  const otherLanguage = locales.find(locale => locale !== 'en');

  /** The language the application starts with. */
  const initialLanguage = async ({ chosen, browser }: { chosen?: string; browser: string }): Promise<string> => {
    if (chosen) {
      Storage.session.set('locale', chosen);
    }
    vi.spyOn(navigator, 'language', 'get').mockReturnValue(browser);
    await registerLocale({ dispatch: vi.fn(() => Promise.resolve()) });
    return vi.mocked(setLocale).mock.calls[0][0];
  };

  beforeEach(() => {
    Storage.session.remove('locale');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('should start with the language the user chose', async () => {
    expect(await initialLanguage({ chosen: 'en', browser: otherLanguage ?? 'zz' })).toBe('en');
  });

  it.skipIf(!otherLanguage)('should start with the language of the browser when the user chose none', async () => {
    expect(await initialLanguage({ browser: otherLanguage! })).toBe(otherLanguage);
  });

  it.skipIf(!otherLanguage)('should start with the language of the browser when the one the user chose is not supported', async () => {
    expect(await initialLanguage({ chosen: 'zz', browser: otherLanguage! })).toBe(otherLanguage);
  });

  it('should start with the native language when the chosen one is a property of the languages object, not a language', async () => {
    expect(await initialLanguage({ chosen: 'constructor', browser: 'zz' })).toBe('en');
  });

  it('should start with the native language when the user chose none and the browser one is not supported', async () => {
    expect(await initialLanguage({ browser: 'zz' })).toBe('en');
  });
});
