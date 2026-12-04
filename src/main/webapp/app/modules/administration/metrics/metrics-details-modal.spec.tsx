import { describe, expect, it, vi } from 'vitest';

import { fireEvent, render, screen } from '@testing-library/react';

import { type MetricDetails } from 'app/shared/jhipster/metrics.model';

import MetricsDetailsModal from './metrics-details-modal';

const details: MetricDetails = {
  label: { text: 'Details' },
  showLines: { text: 'Show' },
  hideLines: { text: 'Hide' },
  columns: [{ text: 'Column' }],
  filters: [
    { label: { text: 'All' }, count: 2, status: 'primary' },
    { label: { text: 'One' }, value: 'ONE', count: 1, status: 'success' },
  ],
  items: [
    { title: 'first', value: 'ONE', status: 'success', lines: ['a line'], cells: ['a cell'] },
    { title: 'second', value: 'TWO', status: 'danger', lines: [], cells: [] },
  ],
};

describe('MetricsDetailsModal', () => {
  it('should filter the items by value and by title', () => {
    render(<MetricsDetailsModal details={details} handleClose={vi.fn()} />);
    expect(screen.getByText(/second/)).not.toBeNull();

    fireEvent.click(screen.getByText(/^One/));
    expect(screen.queryByText(/second/)).toBeNull();

    fireEvent.click(screen.getByText(/^All/));
    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'SECOND' } });
    expect(screen.getByText(/second/)).not.toBeNull();
    expect(screen.queryByText(/first/)).toBeNull();
  });

  it('should show and hide the lines of an item', () => {
    render(<MetricsDetailsModal details={details} handleClose={vi.fn()} />);
    expect(screen.queryByText('a line')).toBeNull();

    fireEvent.click(screen.getByText('Show'));
    expect(screen.getByText('a line')).not.toBeNull();

    fireEvent.click(screen.getByText('Hide'));
    expect(screen.queryByText('a line')).toBeNull();
  });

  it('should close', () => {
    const handleClose = vi.fn();
    render(<MetricsDetailsModal details={details} handleClose={handleClose} />);

    fireEvent.click(screen.getByText('Close', { selector: '.btn-primary' }));

    expect(handleClose).toHaveBeenCalled();
  });
});
