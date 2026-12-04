import { useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { Translate } from 'react-jhipster';
import { Link, useNavigate, useParams } from 'react-router';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { useAppDispatch, useAppSelector } from 'app/config/store';
import { leaveWhenNotFound } from 'app/shared/util/entity-utils';

import LabelDeleteDialog from './label-delete-dialog';
import { getEntity } from './label.reducer';

export const LabelDetail = () => {
  const dispatch = useAppDispatch();

  const { id } = useParams<'id'>();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(getEntity(id!)).unwrap().catch(leaveWhenNotFound(navigate));
  }, []);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const labelEntity = useAppSelector(state => state.label.entity);
  return (
    <Row className="justify-content-center">
      <Col md="8">
        <h2 data-cy="labelDetailsHeading">
          <Translate contentKey="jhipsterSampleApplicationReactApp.label.detail.title">Label</Translate>
        </h2>
        <hr />
        <dl className="row-md jh-entity-details">
          <dt>
            <span>
              <Translate contentKey="global.field.id">ID</Translate>
            </span>
          </dt>
          <dd>{labelEntity.id}</dd>
          <dt>
            <span>
              <Translate contentKey="jhipsterSampleApplicationReactApp.label.label">Label</Translate>
            </span>
          </dt>
          <dd>{labelEntity.label}</dd>
        </dl>
        <Link to="/label" replace className="btn btn-info" data-cy="entityDetailsBackButton">
          <FontAwesomeIcon icon="arrow-left" />{' '}
          <span className="d-none d-md-inline">
            <Translate contentKey="entity.action.back">Back</Translate>
          </span>
        </Link>
        &nbsp;
        <Link to={`/label/${labelEntity.id}/edit`} replace className="btn btn-primary">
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
          <LabelDeleteDialog id={labelEntity.id} onClose={() => setShowDeleteDialog(false)} onDeleted={() => navigate('/label')} />
        ) : null}
      </Col>
    </Row>
  );
};

export default LabelDetail;
