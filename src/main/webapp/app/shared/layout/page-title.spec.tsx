import { describe, expect, it } from 'vitest';

import { render } from '@testing-library/react';

import PageTitle from './page-title';

describe('PageTitle', () => {
  it('should set the title of the document while it is rendered', () => {
    document.title = 'Application';

    const { rerender, unmount } = render(<PageTitle title="First page" />);
    expect(document.title).toBe('First page');

    rerender(<PageTitle title="Second page" />);
    expect(document.title).toBe('Second page');

    unmount();
    expect(document.title).toBe('Application');
  });
});
