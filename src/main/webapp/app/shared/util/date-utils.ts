import dayjs from 'dayjs';

import { APP_LOCAL_DATETIME_FORMAT } from 'app/config/constants';

export const convertDateTimeFromServer = date => (date ? dayjs(date).format(APP_LOCAL_DATETIME_FORMAT) : null);

export const convertDateTimeToServer = (date?: string): string | null => (date ? dayjs(date).toJSON() : null);

export const displayDefaultDateTime = () => dayjs().startOf('day').format(APP_LOCAL_DATETIME_FORMAT);

/**
 * A date in a format of dayjs, in the locale of the application, which the locale reducer sets on dayjs; null without a date.
 */
export const formatDate = (date: string | number | Date | null | undefined, format: string): string | null =>
  date ? dayjs(date).format(format) : null;
