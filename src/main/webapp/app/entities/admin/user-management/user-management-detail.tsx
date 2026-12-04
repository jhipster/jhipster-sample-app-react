import { useEffect, useState } from 'react';
import { Badge, Button, Col, Row } from 'react-bootstrap';
import { Translate } from 'react-jhipster';
import { Link, useNavigate, useParams } from 'react-router';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { APP_DATE_FORMAT } from 'app/config/constants';
import { useAppDispatch, useAppSelector } from 'app/config/store';
import { formatDate } from 'app/shared/util/date-utils';
import { leaveWhenNotFound } from 'app/shared/util/entity-utils';

import UserManagementDeleteDialog from './user-management-delete-dialog';
import { getEntity } from './user-management.reducer';

export const UserManagementDetail = () => {
  const dispatch = useAppDispatch();

  const { id } = useParams<'id'>();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(getEntity(id!)).unwrap().catch(leaveWhenNotFound(navigate));
  }, []);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const account = useAppSelector(state => state.authentication.account);
  const userManagementEntity = useAppSelector(state => state.userManagement.entity);
  return (
    <Row className="justify-content-center">
      <Col md="8">
        <h2 data-cy="userManagementDetailsHeading">
          <Translate contentKey="userManagement.detail.title">UserManagement</Translate>
        </h2>
        <hr />
        <dl className="row-md jh-entity-details">
          <dt>
            <span>
              <Translate contentKey="userManagement.login">Login</Translate>
            </span>
          </dt>
          <dd>{userManagementEntity.login}</dd>
          <dt>
            <span>
              <Translate contentKey="userManagement.firstName">First Name</Translate>
            </span>
          </dt>
          <dd>{userManagementEntity.firstName}</dd>
          <dt>
            <span>
              <Translate contentKey="userManagement.lastName">Last Name</Translate>
            </span>
          </dt>
          <dd>{userManagementEntity.lastName}</dd>
          <dt>
            <span>
              <Translate contentKey="userManagement.email">Email</Translate>
            </span>
          </dt>
          <dd>{userManagementEntity.email}</dd>
          <dt>
            <span>
              <Translate contentKey="userManagement.activated">Activated</Translate>
            </span>
          </dt>
          <dd>{userManagementEntity.activated ? 'true' : 'false'}</dd>
          <dt>
            <span>
              <Translate contentKey="userManagement.langKey">Lang Key</Translate>
            </span>
          </dt>
          <dd>{userManagementEntity.langKey}</dd>
          <dt>
            <span>
              <Translate contentKey="userManagement.createdDate">Created Date</Translate>
            </span>
          </dt>
          <dd>{formatDate(userManagementEntity.createdDate, APP_DATE_FORMAT)}</dd>
          <dt>
            <span>
              <Translate contentKey="userManagement.lastModifiedBy">Last Modified By</Translate>
            </span>
          </dt>
          <dd>{userManagementEntity.lastModifiedBy}</dd>
          <dt>
            <span>
              <Translate contentKey="userManagement.lastModifiedDate">Last Modified Date</Translate>
            </span>
          </dt>
          <dd>{formatDate(userManagementEntity.lastModifiedDate, APP_DATE_FORMAT)}</dd>
          <dt>
            <Translate contentKey="userManagement.profiles">Authority</Translate>
          </dt>
          <dd>
            <ul className="list-unstyled">
              {userManagementEntity.authorities?.map(authority => (
                <li key={authority}>
                  <Badge bg="info">{authority}</Badge>
                </li>
              ))}
            </ul>
          </dd>
        </dl>
        <Link to="/admin/user-management" replace className="btn btn-info" data-cy="entityDetailsBackButton">
          <FontAwesomeIcon icon="arrow-left" />{' '}
          <span className="d-none d-md-inline">
            <Translate contentKey="entity.action.back">Back</Translate>
          </span>
        </Link>
        &nbsp;
        <Link to={`/admin/user-management/${userManagementEntity.login}/edit`} replace className="btn btn-primary">
          <FontAwesomeIcon icon="pencil" />{' '}
          <span className="d-none d-md-inline">
            <Translate contentKey="entity.action.edit">Edit</Translate>
          </span>
        </Link>
        &nbsp;
        <Button
          onClick={() => setShowDeleteDialog(true)}
          disabled={account.login === userManagementEntity.login}
          variant="danger"
          data-cy="entityDeleteButton"
        >
          <FontAwesomeIcon icon="trash" />{' '}
          <span className="d-none d-md-inline">
            <Translate contentKey="entity.action.delete">Delete</Translate>
          </span>
        </Button>
        {showDeleteDialog ? (
          <UserManagementDeleteDialog
            id={userManagementEntity.login}
            onClose={() => setShowDeleteDialog(false)}
            onDeleted={() => navigate('/admin/user-management')}
          />
        ) : null}
      </Col>
    </Row>
  );
};

export default UserManagementDetail;
