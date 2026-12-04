import { useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { Translate } from 'react-jhipster';
import { Link, useNavigate, useParams } from 'react-router';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { useAppDispatch, useAppSelector } from 'app/config/store';
import { leaveWhenNotFound } from 'app/shared/util/entity-utils';

import AuthorityDeleteDialog from './authority-delete-dialog';
import { getEntity } from './authority.reducer';

export const AuthorityDetail = () => {
  const dispatch = useAppDispatch();

  const { id } = useParams<'id'>();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(getEntity(id!)).unwrap().catch(leaveWhenNotFound(navigate));
  }, []);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const authorityEntity = useAppSelector(state => state.authority.entity);
  return (
    <Row className="justify-content-center">
      <Col md="8">
        <h2 data-cy="authorityDetailsHeading">
          <Translate contentKey="jhipsterSampleApplicationReactApp.adminAuthority.detail.title">Authority</Translate>
        </h2>
        <hr />
        <dl className="row-md jh-entity-details">
          <dt>
            <span>
              <Translate contentKey="jhipsterSampleApplicationReactApp.adminAuthority.name">Name</Translate>
            </span>
          </dt>
          <dd>{authorityEntity.name}</dd>
        </dl>
        <Link to="/admin/authority" replace className="btn btn-info" data-cy="entityDetailsBackButton">
          <FontAwesomeIcon icon="arrow-left" />{' '}
          <span className="d-none d-md-inline">
            <Translate contentKey="entity.action.back">Back</Translate>
          </span>
        </Link>
        &nbsp;
        <Link to={`/admin/authority/${authorityEntity.name}/edit`} replace className="btn btn-primary">
          <FontAwesomeIcon icon="pencil" />{' '}
          <span className="d-none d-md-inline">
            <Translate contentKey="entity.action.edit">Edit</Translate>
          </span>
        </Link>
        &nbsp;
        <Button onClick={() => setShowDeleteDialog(true)} variant="danger" data-cy="entityDeleteButton">
          <FontAwesomeIcon icon="trash" />{' '}
          <span className="d-none d-md-inline">
            <Translate contentKey="entity.action.delete">Delete</Translate>
          </span>
        </Button>
        {showDeleteDialog ? (
          <AuthorityDeleteDialog
            id={authorityEntity.name}
            onClose={() => setShowDeleteDialog(false)}
            onDeleted={() => navigate('/admin/authority')}
          />
        ) : null}
      </Col>
    </Row>
  );
};

export default AuthorityDetail;
