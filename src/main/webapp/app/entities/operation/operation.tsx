import { useEffect, useState } from 'react';
import { Button, Table } from 'react-bootstrap';
import { Translate } from 'react-jhipster';
import { Link, useLocation } from 'react-router';

import { faSort, faSortDown, faSortUp } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import InfiniteScroll from 'react-infinite-scroll-component';

import { APP_DATE_FORMAT } from 'app/config/constants';
import { useAppDispatch, useAppSelector } from 'app/config/store';
import { formatDate } from 'app/shared/util/date-utils';
import { getPaginationState } from 'app/shared/util/entity-utils';
import { ASC, DESC, ITEMS_PER_PAGE } from 'app/shared/util/pagination.constants';

import OperationDeleteDialog from './operation-delete-dialog';
import { getEntities, reset } from './operation.reducer';

export const Operation = () => {
  const dispatch = useAppDispatch();

  const pageLocation = useLocation();

  const [deleteId, setDeleteId] = useState<string | number | undefined>();
  const [paginationState, setPaginationState] = useState(() => getPaginationState(pageLocation, ITEMS_PER_PAGE, 'id'));
  const operationList = useAppSelector(state => state.operation.entities);
  const loading = useAppSelector(state => state.operation.loading);
  const links = useAppSelector(state => state.operation.links);

  const getAllEntities = () => {
    dispatch(
      getEntities({
        page: paginationState.activePage - 1,
        size: paginationState.itemsPerPage,
        sort: `${paginationState.sort},${paginationState.order}`,
      }),
    );
  };

  // The list starts again from its first page, which the effect of the page loads when it changes.
  const resetAll = () => {
    dispatch(reset());
    if (paginationState.activePage === 1) {
      getAllEntities();
    } else {
      setPaginationState({
        ...paginationState,
        activePage: 1,
      });
    }
  };

  // The effect of the page loads the first one.
  useEffect(() => {
    dispatch(reset());
  }, []);

  // The list loads its page, and its first page again when it is sorted.
  useEffect(() => {
    getAllEntities();
  }, [paginationState.activePage, paginationState.sort, paginationState.order]);

  const handleLoadMore = () => {
    if (globalThis.scrollY > 0) {
      setPaginationState({
        ...paginationState,
        activePage: paginationState.activePage + 1,
      });
    }
  };

  const sort = p => () => {
    dispatch(reset());
    setPaginationState({
      ...paginationState,
      activePage: 1,
      // A new column sorts ascending first, the sorted one sorts the other way.
      order: paginationState.sort === p && paginationState.order === ASC ? DESC : ASC,
      sort: p,
    });
  };

  const handleSyncList = () => {
    resetAll();
  };

  const getSortIconByFieldName = (fieldName: string) => {
    const sortFieldName = paginationState.sort;
    const { order } = paginationState;
    if (sortFieldName !== fieldName) {
      return faSort;
    }
    return order === ASC ? faSortUp : faSortDown;
  };

  return (
    <div>
      <h2 id="operation-heading" data-cy="OperationHeading">
        <Translate contentKey="jhipsterSampleApplicationReactApp.operation.home.title">Operations</Translate>
        <div className="d-flex justify-content-end">
          <Button className="me-2" variant="info" onClick={handleSyncList} disabled={loading}>
            <FontAwesomeIcon icon="arrows-rotate" spin={loading} />{' '}
            <Translate contentKey="jhipsterSampleApplicationReactApp.operation.home.refreshListLabel">Refresh list</Translate>
          </Button>
          <Link to="/operation/new" className="btn btn-primary" id="jh-create-entity" data-cy="entityCreateButton">
            <FontAwesomeIcon icon="plus" />
            &nbsp;
            <Translate contentKey="jhipsterSampleApplicationReactApp.operation.home.createLabel">Create a new Operation</Translate>
          </Link>
        </div>
      </h2>
      <div className="table-responsive">
        <InfiniteScroll
          dataLength={operationList.length}
          next={handleLoadMore}
          hasMore={paginationState.activePage - 1 < links.next}
          loader={<div className="loader">Loading ...</div>}
        >
          {operationList?.length > 0 ? (
            <Table striped>
              <thead>
                <tr>
                  <th className="hand" onClick={sort('id')}>
                    <Translate contentKey="jhipsterSampleApplicationReactApp.operation.id">ID</Translate>{' '}
                    <FontAwesomeIcon icon={getSortIconByFieldName('id')} />
                  </th>
                  <th className="hand" onClick={sort('date')}>
                    <Translate contentKey="jhipsterSampleApplicationReactApp.operation.date">Date</Translate>{' '}
                    <FontAwesomeIcon icon={getSortIconByFieldName('date')} />
                  </th>
                  <th className="hand" onClick={sort('description')}>
                    <Translate contentKey="jhipsterSampleApplicationReactApp.operation.description">Description</Translate>{' '}
                    <FontAwesomeIcon icon={getSortIconByFieldName('description')} />
                  </th>
                  <th className="hand" onClick={sort('amount')}>
                    <Translate contentKey="jhipsterSampleApplicationReactApp.operation.amount">Amount</Translate>{' '}
                    <FontAwesomeIcon icon={getSortIconByFieldName('amount')} />
                  </th>
                  <th>
                    <Translate contentKey="jhipsterSampleApplicationReactApp.operation.bankAccount">Bank Account</Translate>{' '}
                    <FontAwesomeIcon icon="sort" />
                  </th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {operationList.map(operation => (
                  <tr key={`entity-${operation.id}`} data-cy="entityTable">
                    <td>
                      <Link to={`/operation/${operation.id}`}>{operation.id}</Link>
                    </td>
                    <td>{formatDate(operation.date, APP_DATE_FORMAT)}</td>
                    <td>{operation.description}</td>
                    <td>{operation.amount}</td>
                    <td>
                      {operation.bankAccount ? (
                        <Link to={`/bank-account/${operation.bankAccount.id}`}>{operation.bankAccount.name}</Link>
                      ) : (
                        ''
                      )}
                    </td>
                    <td className="text-end">
                      <div className="btn-group flex-btn-group-container">
                        <Link to={`/operation/${operation.id}`} className="btn btn-info btn-sm" data-cy="entityDetailsButton">
                          <FontAwesomeIcon icon="eye" />{' '}
                          <span className="d-none d-md-inline">
                            <Translate contentKey="entity.action.view">View</Translate>
                          </span>
                        </Link>
                        <Link to={`/operation/${operation.id}/edit`} className="btn btn-primary btn-sm" data-cy="entityEditButton">
                          <FontAwesomeIcon icon="pencil" />{' '}
                          <span className="d-none d-md-inline">
                            <Translate contentKey="entity.action.edit">Edit</Translate>
                          </span>
                        </Link>
                        <Button variant="danger" size="sm" onClick={() => setDeleteId(operation.id)} data-cy="entityDeleteButton">
                          <FontAwesomeIcon icon="trash" />{' '}
                          <span className="d-none d-md-inline">
                            <Translate contentKey="entity.action.delete">Delete</Translate>
                          </span>
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          ) : (
            !loading && (
              <div className="alert alert-warning">
                <Translate contentKey="jhipsterSampleApplicationReactApp.operation.home.notFound">No Operations found</Translate>
              </div>
            )
          )}
        </InfiniteScroll>
      </div>
      {deleteId === undefined ? null : (
        <OperationDeleteDialog
          id={deleteId}
          onClose={() => setDeleteId(undefined)}
          onDeleted={() => {
            setDeleteId(undefined);
            resetAll();
          }}
        />
      )}
    </div>
  );
};

export default Operation;
