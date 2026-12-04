import { useEffect, useState } from 'react';
import { Button, Table } from 'react-bootstrap';
import { Translate } from 'react-jhipster';
import { Link, useLocation, useNavigate } from 'react-router';

import { faSort, faSortDown, faSortUp } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { useAppDispatch, useAppSelector } from 'app/config/store';
import { getSortState } from 'app/shared/util/entity-utils';
import { ASC, DESC } from 'app/shared/util/pagination.constants';

import AuthorityDeleteDialog from './authority-delete-dialog';
import { getEntities } from './authority.reducer';

export const Authority = () => {
  const dispatch = useAppDispatch();

  const pageLocation = useLocation();
  const navigate = useNavigate();

  const [deleteId, setDeleteId] = useState<string | number | undefined>();
  const [sortState, setSortState] = useState(() => getSortState(pageLocation, 'name'));
  const authorityList = useAppSelector(state => state.authority.entities);
  const loading = useAppSelector(state => state.authority.loading);

  const getAllEntities = () => {
    dispatch(
      getEntities({
        sort: `${sortState.sort},${sortState.order}`,
      }),
    );
  };

  const sortEntities = () => {
    getAllEntities();
    const endURL = `?sort=${sortState.sort},${sortState.order}`;
    if (pageLocation.search !== endURL) {
      navigate(`${pageLocation.pathname}${endURL}`);
    }
  };

  useEffect(() => {
    sortEntities();
  }, [sortState.order, sortState.sort]);

  const sort = p => () => {
    setSortState({
      ...sortState,
      // A new column sorts ascending first, the sorted one sorts the other way.
      order: sortState.sort === p && sortState.order === ASC ? DESC : ASC,
      sort: p,
    });
  };

  const handleSyncList = () => {
    sortEntities();
  };

  const getSortIconByFieldName = (fieldName: string) => {
    const sortFieldName = sortState.sort;
    const { order } = sortState;
    if (sortFieldName !== fieldName) {
      return faSort;
    }
    return order === ASC ? faSortUp : faSortDown;
  };

  return (
    <div>
      <h2 id="authority-heading" data-cy="AuthorityHeading">
        <Translate contentKey="jhipsterSampleApplicationReactApp.adminAuthority.home.title">Authorities</Translate>
        <div className="d-flex justify-content-end">
          <Button className="me-2" variant="info" onClick={handleSyncList} disabled={loading}>
            <FontAwesomeIcon icon="arrows-rotate" spin={loading} />{' '}
            <Translate contentKey="jhipsterSampleApplicationReactApp.adminAuthority.home.refreshListLabel">Refresh list</Translate>
          </Button>
          <Link to="/admin/authority/new" className="btn btn-primary" id="jh-create-entity" data-cy="entityCreateButton">
            <FontAwesomeIcon icon="plus" />
            &nbsp;
            <Translate contentKey="jhipsterSampleApplicationReactApp.adminAuthority.home.createLabel">Create a new Authority</Translate>
          </Link>
        </div>
      </h2>
      <div className="table-responsive">
        {authorityList?.length > 0 ? (
          <Table striped>
            <thead>
              <tr>
                <th className="hand" onClick={sort('name')}>
                  <Translate contentKey="jhipsterSampleApplicationReactApp.adminAuthority.name">Name</Translate>{' '}
                  <FontAwesomeIcon icon={getSortIconByFieldName('name')} />
                </th>
                <th />
              </tr>
            </thead>
            <tbody>
              {authorityList.map(authority => (
                <tr key={`entity-${authority.name}`} data-cy="entityTable">
                  <td>
                    <Link to={`/admin/authority/${authority.name}`}>{authority.name}</Link>
                  </td>
                  <td className="text-end">
                    <div className="btn-group flex-btn-group-container">
                      <Link to={`/admin/authority/${authority.name}`} className="btn btn-info btn-sm" data-cy="entityDetailsButton">
                        <FontAwesomeIcon icon="eye" />{' '}
                        <span className="d-none d-md-inline">
                          <Translate contentKey="entity.action.view">View</Translate>
                        </span>
                      </Link>
                      <Link to={`/admin/authority/${authority.name}/edit`} className="btn btn-primary btn-sm" data-cy="entityEditButton">
                        <FontAwesomeIcon icon="pencil" />{' '}
                        <span className="d-none d-md-inline">
                          <Translate contentKey="entity.action.edit">Edit</Translate>
                        </span>
                      </Link>
                      <Button variant="danger" size="sm" onClick={() => setDeleteId(authority.name)} data-cy="entityDeleteButton">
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
              <Translate contentKey="jhipsterSampleApplicationReactApp.adminAuthority.home.notFound">No Authorities found</Translate>
            </div>
          )
        )}
      </div>
      {deleteId === undefined ? null : (
        <AuthorityDeleteDialog
          id={deleteId}
          onClose={() => setDeleteId(undefined)}
          onDeleted={() => {
            setDeleteId(undefined);
            sortEntities();
          }}
        />
      )}
    </div>
  );
};

export default Authority;
