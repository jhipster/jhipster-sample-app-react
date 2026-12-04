import { beforeEach, describe, expect, it, vi } from 'vitest';

import { render } from '@testing-library/react';

import ErrorBoundary from 'app/shared/error/error-boundary';

const ErrorComp = () => {
  throw new Error('test');
};

describe('error component', () => {
  beforeEach(() => {
    // React logs the errors that the error boundaries catch
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  it('should throw an error when component is not enclosed in Error Boundary', () => {
    expect(() => render(<ErrorComp />)).toThrow(Error);
  });

  it('should call Error Boundary componentDidCatch method', () => {
    const spy = vi.spyOn(ErrorBoundary.prototype, 'componentDidCatch');
    render(
      <ErrorBoundary>
        <ErrorComp />
      </ErrorBoundary>,
    );
    expect(spy).toHaveBeenCalled();
  });
});
