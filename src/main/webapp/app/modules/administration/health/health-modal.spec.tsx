import { describe, expect, it, vi } from 'vitest';

import { render, screen } from '@testing-library/react';

import HealthModal from './health-modal';

describe('HealthModal', () => {
  it('should render without a check', () => {
    render(<HealthModal showModal handleClose={vi.fn()} />);

    expect(screen.getByRole('dialog').querySelectorAll('tbody tr')).toHaveLength(0);
  });
});
