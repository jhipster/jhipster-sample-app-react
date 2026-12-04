import { describe, expect, it } from 'vitest';

import { renderWithStore } from 'app/shared/util/test-utils';

import EntitiesRoutes from './routes';

describe('Entities routes', () => {
  it('should tell when the page is not found', () => {
    const { container } = renderWithStore(<EntitiesRoutes />, '/unknown');

    expect(container.querySelector('.alert-danger')).not.toBeNull();
  });
});
