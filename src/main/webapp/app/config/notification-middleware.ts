import { TranslatorContext, translate } from 'react-jhipster';

import { AxiosError, isAxiosError } from 'axios';
import { toast } from 'react-toastify';

import { PROBLEM_WITH_MESSAGE_TYPE } from 'app/shared/jhipster/error.constants';
import { getMessageFromHeaders } from 'app/shared/jhipster/headers';
import { FieldErrorVM, getServerProblem, isConstraintViolation } from 'app/shared/jhipster/problem-details';
import { isFulfilledAction, isRejectedAction } from 'app/shared/reducers/reducer.utils';

type ToastMessage = {
  message?: string;
  key?: string;
  data?: any;
};

/** The translation of the key, else the message, else the key itself. */
const translateMessage = ({ key, data, message }: ToastMessage) => {
  const text = key ? translate(key, data) : undefined;
  return !text || text === `${TranslatorContext.context.missingTranslationMsg}[${key}]` ? (message ?? key) : text;
};

const addErrorAlert = (message: ToastMessage) => {
  toast.error(translateMessage(message));
};

const getFieldErrorToast = (fieldError: FieldErrorVM): Required<ToastMessage> => {
  // The code of the constraint is the key of its translation, older servers send it as the message.
  const code = fieldError.code ?? fieldError.message;
  const errorKey = ['Min', 'Max', 'DecimalMin', 'DecimalMax'].includes(code) ? 'Size' : code;
  // convert 'something[14].other[4].id' to 'something[].other[].id' so translations can be written to it
  const convertedField = fieldError.field.replace(/\[\d*\]/g, '[]');
  // The keys of the users are not prefixed by the application.
  const keyPrefix =
    fieldError.objectName === 'userManagement' ? 'userManagement' : `jhipsterSampleApplicationReactApp.${fieldError.objectName}`;
  const fieldName = translateMessage({ key: `${keyPrefix}.${convertedField}`, message: convertedField });
  // Without the translation of its code, the error shows the field and the message of the server.
  return { message: `${fieldName}: ${fieldError.message}`, key: `error.${errorKey}`, data: { fieldName } };
};

/** The text of a field error, as its notification shows it. */
export const getFieldErrorMessage = (fieldError: FieldErrorVM): string => {
  const message = getFieldErrorToast(fieldError);
  return translateMessage(message);
};

// eslint-disable-next-line complexity
export default () => next => action => {
  const { error, payload } = action;

  /**
   *
   * The notification middleware serves to add success and error notifications
   */
  if (isFulfilledAction(action) && payload?.headers) {
    const { alertMessage, alertKey, param } = getMessageFromHeaders(payload.headers);
    if (alertKey) {
      toast.success(translate(alertKey, { param }));
    } else if (alertMessage) {
      toast.success(alertMessage);
    }
  }

  if (isRejectedAction(action) && isAxiosError(error)) {
    if (error.response) {
      const { response } = error;
      if (response.status === 401) {
        // Ignore, page will be redirected to login.
      } else if (error.config?.url?.endsWith('api/account') || error.config?.url?.endsWith('api/authenticate')) {
        // Ignore, authentication status check and authentication are treated differently.
      } else if (response.status === 403) {
        // The server denies the access without a body.
        addErrorAlert({
          message: 'You are not authorized to access this page.',
          key: 'error.http.403',
        });
      } else if (response.status === 0) {
        // connection refused, server not reachable
        addErrorAlert({
          message: 'Server not reachable',
          key: 'error.server.not.reachable',
        });
      } else if (response.status === 404 && action.type.endsWith('/fetch_entity/rejected')) {
        // Ignore, the screen of the entity leaves for the page not found, which tells it.
      } else if (response.status === 404) {
        addErrorAlert({
          message: 'Not found',
          key: 'error.url.not.found',
        });
      } else {
        const { data } = response;
        const problem = getServerProblem(data);
        if (isConstraintViolation(problem) && problem.fieldErrors.length > 0) {
          problem.fieldErrors.forEach(fieldError => addErrorAlert(getFieldErrorToast(fieldError)));
        } else {
          const { errorMessage, errorKey, param } = getMessageFromHeaders(response.headers ?? {});
          if (errorKey) {
            const entityName = translate(`global.menu.entities.${param}`);
            addErrorAlert({ key: errorKey, data: { entityName } });
          } else if (errorMessage) {
            addErrorAlert({ message: errorMessage });
          } else if (problem?.message && (problem.type === PROBLEM_WITH_MESSAGE_TYPE || isConstraintViolation(problem))) {
            // A problem of the account, like a wrong password, tells its detail below: its message is the one of its status.
            addErrorAlert({ message: problem.detail, key: problem.message });
          } else if (typeof data === 'string' && data !== '') {
            addErrorAlert({ message: data });
          } else {
            toast.error(data?.detail ?? data?.message ?? data?.error ?? data?.title ?? 'Unknown error!');
          }
        }
      }
    } else if (error.config?.url?.endsWith('api/account') && error.config.method === 'get') {
      // eslint-disable-next-line no-console
      console.log('Authentication Error: Trying to access url api/account with GET.');
    } else if (error.code === AxiosError.ERR_NETWORK) {
      // no response: the server is not reachable
      addErrorAlert({
        message: 'Server not reachable',
        key: 'error.server.not.reachable',
      });
    } else {
      addErrorAlert({ message: error.message ?? 'Unknown error!' });
    }
  } else if (error) {
    addErrorAlert({ message: error.message ?? 'Unknown error!' });
  }

  return next(action);
};
