import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';

import deepmerge from 'deepmerge';
import type { Plugin } from 'vite';

// The file of a language, like i18n/en/en.js.
const languageFile = /[\\/]i18n[\\/]([^\\/]+)[\\/]\1\.js$/;

/**
 * The module of a language, with its translations merged at build time: it imports nothing, so it does not depend on a shared module.
 */
const mergeTranslations = async (languageDir: string, addDependency: (file: string) => void): Promise<string> => {
  const files = (await readdir(languageDir)).filter(file => file.endsWith('.json')).sort();
  const translations = await Promise.all(
    files.map(async file => {
      const translationFile = path.join(languageDir, file);
      addDependency(translationFile);
      return JSON.parse(await readFile(translationFile, 'utf-8'));
    }),
  );
  return `export default ${JSON.stringify(deepmerge.all(translations))};`;
};

export const i18nVitePlugin = (): Plugin => ({
  name: 'jhipster:i18n',
  enforce: 'pre',
  load(id) {
    const [file] = id.split('?');
    return languageFile.test(file) ? mergeTranslations(path.dirname(file), dependency => this.addWatchFile(dependency)) : undefined;
  },
});
