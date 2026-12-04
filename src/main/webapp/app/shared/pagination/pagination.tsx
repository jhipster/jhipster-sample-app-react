import { useEffect } from 'react';
import { Pagination } from 'react-bootstrap';

export interface IJhiPaginationProps {
  activePage: number;
  onSelect: (page: number) => void;
  maxButtons: number;
  totalItems: number;
  itemsPerPage: number;
}

type PageDisplay = 'display' | 'disabled' | 'hidden';

/**
 * How each page is shown: its button, an ellipsis for the pages hidden after it, or nothing.
 * The first, the last and the pages around the active one have their button.
 */
export const pageDisplays = (activePage: number, maxPage: number, maxButtons: number): { page: number; display: PageDisplay }[] => {
  const padSup = Math.floor((maxButtons - 1) / 2);
  const padInf = padSup + ((maxButtons - 1) % 2);
  const displays: { page: number; display: PageDisplay }[] = [];
  let previous: PageDisplay | undefined;
  for (let j = 0; j < maxPage; j++) {
    let display: PageDisplay;
    if (
      j === 0 ||
      j === maxPage - 1 ||
      j === activePage - 1 ||
      j === activePage - 2 ||
      (activePage === 1 && j === 1) ||
      (activePage - padInf < j && j < activePage + padSup)
    ) {
      display = 'display';
    } else if (previous === 'disabled') {
      display = 'hidden';
    } else {
      display = 'disabled';
    }
    displays.push({ page: j + 1, display });
    previous = display === 'hidden' ? 'disabled' : display;
  }
  return displays;
};

/**
 * The buttons of the pages of a list, the active page moved to the last one when it is past it.
 */
export const JhiPagination = ({ activePage, onSelect, maxButtons, totalItems, itemsPerPage }: IJhiPaginationProps) => {
  const maxPage = Math.ceil(totalItems / itemsPerPage);

  useEffect(() => {
    const page = totalItems === 0 ? 1 : Math.min(activePage, maxPage);
    if (page !== activePage) {
      onSelect(page);
    }
  }, [activePage, maxPage, totalItems, onSelect]);

  return (
    <div>
      <Pagination>
        <Pagination.First disabled={activePage === 1} onClick={() => onSelect(1)} />
        <Pagination.Prev disabled={activePage === 1} onClick={() => onSelect(activePage - 1)} />
        {pageDisplays(activePage, maxPage, maxButtons).map(({ page, display }) => {
          if (display === 'display') {
            return (
              <Pagination.Item active={activePage === page} key={page} onClick={() => onSelect(page)}>
                {page}
              </Pagination.Item>
            );
          }
          return display === 'disabled' ? <Pagination.Ellipsis disabled key={page} /> : null;
        })}
        <Pagination.Next disabled={activePage === maxPage} onClick={() => onSelect(activePage + 1)} />
        <Pagination.Last disabled={activePage === maxPage} onClick={() => onSelect(maxPage)} />
      </Pagination>
    </div>
  );
};
