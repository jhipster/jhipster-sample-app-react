import { beforeEach, describe, expect, it } from 'vitest';
import { TranslatorContext } from 'react-jhipster';

import { render, screen } from '@testing-library/react';

import { JhiItemCount } from './item-count';

describe('JhiItemCount', () => {
  beforeEach(() => {
    TranslatorContext.registerTranslations('en', { global: { 'item-count': 'Showing {{first}} - {{second}} of {{total}} items.' } });
    TranslatorContext.setLocale('en');
  });

  it('should show the range of the items of the page', () => {
    const { rerender } = render(<JhiItemCount page={1} itemsPerPage={10} total={25} />);

    expect(screen.getByText('Showing 1 - 10 of 25 items.')).not.toBeNull();

    rerender(<JhiItemCount page={3} itemsPerPage={10} total={25} />);

    expect(screen.getByText('Showing 21 - 25 of 25 items.')).not.toBeNull();
  });
});
