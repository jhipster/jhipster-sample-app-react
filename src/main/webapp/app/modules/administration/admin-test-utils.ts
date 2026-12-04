import administration, { type AdministrationState } from './administration.reducer';

/** The state of the administration screens, with the values a spec gives. */
export const administrationState = (state: Partial<AdministrationState> = {}): { administration: AdministrationState } => ({
  administration: { ...administration(undefined, { type: '' }), ...state },
});
