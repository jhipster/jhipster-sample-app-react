import { describe, expect, it, vi } from 'vitest';

import { cleanEntity, getPaginationState, getSortState, leaveWhenNotFound, loadMoreDataWhenScrolled, mapIdList } from './entity-utils';

describe('Entity utils', () => {
  describe('cleanEntity', () => {
    it('should not remove fields with an id', () => {
      const entityA = {
        a: {
          id: 5,
        },
      };
      const entityB = {
        a: {
          id: '5',
        },
      };

      expect(cleanEntity({ ...entityA })).toEqual(entityA);
      expect(cleanEntity({ ...entityB })).toEqual(entityB);
    });

    it('should remove fields with an empty id', () => {
      const entity = {
        a: {
          id: '',
        },
      };

      expect(cleanEntity({ ...entity })).toEqual({});
    });

    it('should not remove fields that are not objects', () => {
      const entity = {
        a: '',
        b: 5,
        c: [],
        d: '5',
      };

      expect(cleanEntity({ ...entity })).toEqual(entity);
    });
  });

  describe('mapIdList', () => {
    it("should map ids no matter the element's type", () => {
      const ids = ['jhipster', '', 1, { key: 'value' }];

      expect(mapIdList(ids)).toEqual([{ id: 'jhipster' }, { id: 1 }, { id: { key: 'value' } }]);
    });

    it('should return an empty array', () => {
      const ids = [];

      expect(mapIdList(ids)).toEqual([]);
    });
  });

  describe('leaveWhenNotFound', () => {
    it('should leave for the page not found when the record does not exist', () => {
      const navigate = vi.fn();
      leaveWhenNotFound(navigate)({ response: { status: 404 } });
      expect(navigate).toHaveBeenCalledWith('/404', { replace: true });
    });

    it('should stay for the other errors', () => {
      const navigate = vi.fn();
      leaveWhenNotFound(navigate)({ response: { status: 500 } });
      leaveWhenNotFound(navigate)(new Error('Network Error'));
      expect(navigate).not.toHaveBeenCalled();
    });
  });

  describe('getSortState', () => {
    it('should give the default field and order without a sort parameter', () => {
      expect(getSortState({ search: '' })).toEqual({ sort: 'id', order: 'asc' });
      expect(getSortState({ search: '?page=2' }, 'name', 'desc')).toEqual({ sort: 'name', order: 'desc' });
    });

    it('should give the field and the order of the sort parameter', () => {
      expect(getSortState({ search: '?sort=name,desc' })).toEqual({ sort: 'name', order: 'desc' });
    });

    it('should give the default order to a field without one', () => {
      expect(getSortState({ search: '?sort=name' }, 'id', 'desc')).toEqual({ sort: 'name', order: 'desc' });
    });
  });

  describe('getPaginationState', () => {
    it('should give the first page and the default sort without parameters', () => {
      expect(getPaginationState({ search: '' }, 25)).toEqual({ itemsPerPage: 25, sort: 'id', order: 'asc', activePage: 1 });
    });

    it('should give the page and the sort of the parameters', () => {
      expect(getPaginationState({ search: '?sort=name,desc&page=42' }, 25)).toEqual({
        itemsPerPage: 25,
        sort: 'name',
        order: 'desc',
        activePage: 42,
      });
    });

    it('should give the first page for a page that is not a positive integer', () => {
      expect(['?page=invalid', '?page=0', '?page=-2', '?page=3abc'].map(search => getPaginationState({ search }, 25).activePage)).toEqual([
        1, 1, 1, 1,
      ]);
    });
  });

  describe('loadMoreDataWhenScrolled', () => {
    it('should give the items of the page alone for a single page or without items loaded', () => {
      expect(loadMoreDataWhenScrolled([{ id: 1 }], [{ id: 2 }], { first: 0, last: 0 })).toEqual([{ id: 2 }]);
      expect(loadMoreDataWhenScrolled([], [{ id: 2 }], { first: 0, last: 3 })).toEqual([{ id: 2 }]);
    });

    it('should add the items of the page after the ones loaded', () => {
      expect(loadMoreDataWhenScrolled([{ id: 1 }, { id: 2 }], [{ id: 3 }], { first: 0, last: 3 })).toEqual([
        { id: 1 },
        { id: 2 },
        { id: 3 },
      ]);
    });

    it('should give null for a page with more items than the ones loaded', () => {
      expect(loadMoreDataWhenScrolled([{ id: 1 }], [{ id: 2 }, { id: 3 }], { first: 0, last: 3 })).toBeNull();
    });
  });
});
