import { describe, expect, it } from 'vitest';

import { render } from '@testing-library/react';

import DocsPage from './docs';

describe('DocsPage', () => {
  it('should render the API documentation', () => {
    render(<DocsPage />);

    expect(document.querySelector('iframe')?.getAttribute('src')).toBe('../swagger-ui/index.html');
  });
});
