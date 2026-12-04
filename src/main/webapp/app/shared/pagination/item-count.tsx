import { Translate } from 'react-jhipster';

export interface IJhiItemCountProps {
  page: number;
  total: number;
  itemsPerPage: number;
}

/**
 * The range of the items of a page, among the total.
 */
export const JhiItemCount = ({ page, total, itemsPerPage }: IJhiItemCountProps) => {
  const first = (page - 1) * itemsPerPage + 1;
  const second = Math.min(page * itemsPerPage, total);

  return (
    <div className="info jhi-item-count">
      <Translate contentKey="global.item-count" interpolate={{ first, second, total }}>
        Count
      </Translate>
    </div>
  );
};
