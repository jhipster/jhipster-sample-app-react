import { describe, expect, it, vi } from 'vitest';

import { fireEvent, render, screen } from '@testing-library/react';

import { JhiPagination, pageDisplays } from './pagination';

describe('JhiPagination', () => {
  describe('pageDisplays', () => {
    it('should show the first, the last and the pages around the active one, an ellipsis for the others', () => {
      expect(pageDisplays(5, 10, 5).map(({ display }) => display)).toEqual([
        'display',
        'disabled',
        'hidden',
        'display',
        'display',
        'display',
        'display',
        'disabled',
        'hidden',
        'display',
      ]);
    });

    it('should show every page of a short list', () => {
      expect(pageDisplays(1, 3, 5).map(({ display }) => display)).toEqual(['display', 'display', 'display']);
    });
  });

  it('should select the page clicked, the previous and the next one', () => {
    const onSelect = vi.fn();
    render(<JhiPagination activePage={2} onSelect={onSelect} maxButtons={5} totalItems={50} itemsPerPage={10} />);

    fireEvent.click(screen.getByText('3'));
    fireEvent.click(screen.getByText('Previous'));
    fireEvent.click(screen.getByText('Next'));

    expect(onSelect.mock.calls).toEqual([[3], [1], [3]]);
  });

  it('should move to the last page when the active one is past it', () => {
    const onSelect = vi.fn();
    render(<JhiPagination activePage={4} onSelect={onSelect} maxButtons={5} totalItems={25} itemsPerPage={10} />);

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(3);
  });

  it('should move to the first page without items', () => {
    const onSelect = vi.fn();
    render(<JhiPagination activePage={2} onSelect={onSelect} maxButtons={5} totalItems={0} itemsPerPage={10} />);

    expect(onSelect).toHaveBeenCalledExactlyOnceWith(1);
  });
});
