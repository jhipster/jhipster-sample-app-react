import { translate } from 'react-jhipster';

import { type Label } from 'app/shared/jhipster/label';

/** The text of a label in the language of the user, or its text when it has no translation. */
export const labelText = ({ text, translationKey }: Label): string => {
  const translated: string | undefined = translationKey && translate(translationKey);
  return !translated || translated.startsWith('translation-not-found') ? text : translated;
};
