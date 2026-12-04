import { useEffect, useState } from 'react';
import { Badge, Button, Table } from 'react-bootstrap';
import { Translate } from 'react-jhipster';
import { Link, useLocation, useNavigate } from 'react-router';

import { faSort, faSortDown, faSortUp } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { APP_DATE_FORMAT } from 'app/config/constants';
import { useAppDispatch, useAppSelector } from 'app/config/store';
import { JhiItemCount } from 'app/shared/pagination/item-count';
import { JhiPagination } from 'app/shared/pagination/pagination';
import { formatDate } from 'app/shared/util/date-utils';
import { getPaginationState } from 'app/shared/util/entity-utils';
import { ASC, DESC, ITEMS_PER_PAGE, SORT } from 'app/shared/util/pagination.constants';

import UserManagementDeleteDialog from './user-management-delete-dialog';
import { getEntities, updateEntity } from './user-management.reducer';

export const UserManagement = () => {
  const dispatch = useAppDispatch();

  const pageLocation = useLocation();
  const navigate = useNavigate();

  const [deleteId, setDeleteId] = useState<string | number | undefined>();
  const [paginationState, setPaginationState] = useState(() => getPaginationState(pageLocation, ITEMS_PER_PAGE, 'login'));
  const account = useAppSelector(state => state.authentication.account);
  const userManagementList = useAppSelector(state => state.userManagement.entities);
  const loading = useAppSelector(state => state.userManagement.loading);
  const totalItems = useAppSelector(state => state.userManagement.totalItems);

  const getAllEntities = () => {
    dispatch(
      getEntities({
        page: paginationState.activePage - 1,
        size: paginationState.itemsPerPage,
        sort: `${paginationState.sort},${paginationState.order}`,
      }),
    );
  };

  const sortEntities = () => {
    getAllEntities();
    const endURL = `?page=${paginationState.activePage}&sort=${paginationState.sort},${paginationState.order}`;
    if (pageLocation.search !== endURL) {
      navigate(`${pageLocation.pathname}${endURL}`);
    }
  };

  useEffect(() => {
    sortEntities();
  }, [paginationState.activePage, paginationState.order, paginationState.sort]);

  useEffect(() => {
    const params = new URLSearchParams(pageLocation.search);
    if (params.get('page') && params.get(SORT)) {
      setPaginationState({ ...paginationState, ...getPaginationState(pageLocation, paginationState.itemsPerPage) });
    }
  }, [pageLocation.search]);

  const sort = p => () => {
    setPaginationState({
      ...paginationState,
      // A new sort shows its first page.
      activePage: 1,
      // A new column sorts ascending first, the sorted one sorts the other way.
      order: paginationState.sort === p && paginationState.order === ASC ? DESC : ASC,
      sort: p,
    });
  };

  const handlePagination = currentPage =>
    setPaginationState({
      ...paginationState,
      activePage: currentPage,
    });

  const handleSyncList = () => {
    sortEntities();
  };

  const getSortIconByFieldName = (fieldName: string) => {
    const sortFieldName = paginationState.sort;
    const { order } = paginationState;
    if (sortFieldName !== fieldName) {
      return faSort;
    }
    return order === ASC ? faSortUp : faSortDown;
  };

  const toggleActive = userManagement => () => {
    dispatch(updateEntity({ ...userManagement, activated: !userManagement.activated }));
  };

  return (
    <div>
      <h2 id="user-management-heading" data-cy="UserManagementHeading">
        <Translate contentKey="userManagement.home.title">User Managements</Translate>
        <div className="d-flex justify-content-end">
          <Button className="me-2" variant="info" onClick={handleSyncList} disabled={loading}>
            <FontAwesomeIcon icon="arrows-rotate" spin={loading} />{' '}
            <Translate contentKey="userManagement.home.refreshListLabel">Refresh list</Translate>
          </Button>
          <Link to="/admin/user-management/new" className="btn btn-primary" id="jh-create-entity" data-cy="entityCreateButton">
            <FontAwesomeIcon icon="plus" />
            &nbsp;
            <Translate contentKey="userManagement.home.createLabel">Create a new User Management</Translate>
          </Link>
        </div>
      </h2>
      <div className="table-responsive">
        {userManagementList?.length > 0 ? (
          <Table striped>
            <thead>
              <tr>
                <th className="hand" onClick={sort('login')}>
                  <Translate contentKey="userManagement.login">Login</Translate> <FontAwesomeIcon icon={getSortIconByFieldName('login')} />
                </th>
                <th className="hand" onClick={sort('email')}>
                  <Translate contentKey="userManagement.email">Email</Translate> <FontAwesomeIcon icon={getSortIconByFieldName('email')} />
                </th>
                <th className="hand" onClick={sort('activated')}>
                  <Translate contentKey="userManagement.activated">Activated</Translate>{' '}
                  <FontAwesomeIcon icon={getSortIconByFieldName('activated')} />
                </th>
                <th className="hand" onClick={sort('langKey')}>
                  <Translate contentKey="userManagement.langKey">Lang Key</Translate>{' '}
                  <FontAwesomeIcon icon={getSortIconByFieldName('langKey')} />
                </th>
                <th className="hand" onClick={sort('createdDate')}>
                  <Translate contentKey="userManagement.createdDate">Created Date</Translate>{' '}
                  <FontAwesomeIcon icon={getSortIconByFieldName('createdDate')} />
                </th>
                <th className="hand" onClick={sort('lastModifiedBy')}>
                  <Translate contentKey="userManagement.lastModifiedBy">Last Modified By</Translate>{' '}
                  <FontAwesomeIcon icon={getSortIconByFieldName('lastModifiedBy')} />
                </th>
                <th className="hand" onClick={sort('lastModifiedDate')}>
                  <Translate contentKey="userManagement.lastModifiedDate">Last Modified Date</Translate>{' '}
                  <FontAwesomeIcon icon={getSortIconByFieldName('lastModifiedDate')} />
                </th>
                <th>
                  <Translate contentKey="userManagement.profiles">Authority</Translate> <FontAwesomeIcon icon="sort" />
                </th>
                <th />
              </tr>
            </thead>
            <tbody>
              {userManagementList.map(userManagement => (
                <tr key={`entity-${userManagement.login}`} data-cy="entityTable">
                  <td>
                    <Link to={`/admin/user-management/${userManagement.login}`}>{userManagement.login}</Link>
                  </td>
                  <td>{userManagement.email}</td>
                  <td>
                    {userManagement.activated ? (
                      <Button
                        variant="success"
                        size="sm"
                        onClick={toggleActive(userManagement)}
                        disabled={account.login === userManagement.login}
                      >
                        <Translate contentKey="userManagement.activated">Activated</Translate>
                      </Button>
                    ) : (
                      <Button variant="danger" size="sm" onClick={toggleActive(userManagement)}>
                        <Translate contentKey="userManagement.deactivated">Deactivated</Translate>
                      </Button>
                    )}
                  </td>
                  <td>{userManagement.langKey}</td>
                  <td>{formatDate(userManagement.createdDate, APP_DATE_FORMAT)}</td>
                  <td>{userManagement.lastModifiedBy}</td>
                  <td>{formatDate(userManagement.lastModifiedDate, APP_DATE_FORMAT)}</td>
                  <td>
                    {userManagement.authorities?.map(authority => (
                      <div key={authority}>
                        <Badge bg="info">{authority}</Badge>
                      </div>
                    ))}
                  </td>
                  <td className="text-end">
                    <div className="btn-group flex-btn-group-container">
                      <Link
                        to={`/admin/user-management/${userManagement.login}`}
                        className="btn btn-info btn-sm"
                        data-cy="entityDetailsButton"
                      >
                        <FontAwesomeIcon icon="eye" />{' '}
                        <span className="d-none d-md-inline">
                          <Translate contentKey="entity.action.view">View</Translate>
                        </span>
                      </Link>
                      <Link
                        to={`/admin/user-management/${userManagement.login}/edit?page=${paginationState.activePage}&sort=${paginationState.sort},${paginationState.order}`}
                        className="btn btn-primary btn-sm"
                        data-cy="entityEditButton"
                      >
                        <FontAwesomeIcon icon="pencil" />{' '}
                        <span className="d-none d-md-inline">
                          <Translate contentKey="entity.action.edit">Edit</Translate>
                        </span>
                      </Link>
                      <Button
                        variant="danger"
                        size="sm"
                        onClick={() => setDeleteId(userManagement.login)}
                        disabled={account.login === userManagement.login}
                        data-cy="entityDeleteButton"
                      >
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
              <Translate contentKey="userManagement.home.notFound">No User Managements found</Translate>
            </div>
          )
        )}
      </div>
      {totalItems ? (
        <div className={userManagementList && userManagementList.length > 0 ? '' : 'd-none'}>
          <div className="justify-content-center d-flex">
            <JhiItemCount page={paginationState.activePage} total={totalItems} itemsPerPage={paginationState.itemsPerPage} />
          </div>
          <div className="justify-content-center d-flex">
            <JhiPagination
              activePage={paginationState.activePage}
              onSelect={handlePagination}
              maxButtons={5}
              itemsPerPage={paginationState.itemsPerPage}
              totalItems={totalItems}
            />
          </div>
        </div>
      ) : (
        ''
      )}
      {deleteId === undefined ? null : (
        <UserManagementDeleteDialog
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

export default UserManagement;
