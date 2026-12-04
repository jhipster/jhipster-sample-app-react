import { describe, expect, it } from 'vitest';

import { formatDate } from './date-utils';

describe('date-utils', () => {
  describe('formatDate', () => {
    it('should format a date with the format given', () => {
      expect(formatDate('2026-01-02T03:04:00', 'YYYY-MM-DD HH:mm')).toBe('2026-01-02 03:04');
    });

    it('should give null without a date', () => {
      expect([null, undefined, ''].map(date => formatDate(date, 'YYYY'))).toEqual([null, null, null]);
    });
  });
});
