import { useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { Translate } from 'react-jhipster';
import { Link, useNavigate, useParams } from 'react-router';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { APP_DATE_FORMAT } from 'app/config/constants';
import { useAppDispatch, useAppSelector } from 'app/config/store';
import { formatDate } from 'app/shared/util/date-utils';
import { leaveWhenNotFound } from 'app/shared/util/entity-utils';

import OperationDeleteDialog from './operation-delete-dialog';
import { getEntity } from './operation.reducer';

export const OperationDetail = () => {
  const dispatch = useAppDispatch();

  const { id } = useParams<'id'>();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(getEntity(id!)).unwrap().catch(leaveWhenNotFound(navigate));
  }, []);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const operationEntity = useAppSelector(state => state.operation.entity);
  return (
    <Row className="justify-content-center">
      <Col md="8">
        <h2 data-cy="operationDetailsHeading">
          <Translate contentKey="jhipsterSampleApplicationReactApp.operation.detail.title">Operation</Translate>
        </h2>
        <hr />
        <dl className="row-md jh-entity-details">
          <dt>
            <span>
              <Translate contentKey="global.field.id">ID</Translate>
            </span>
          </dt>
          <dd>{operationEntity.id}</dd>
          <dt>
            <span>
              <Translate contentKey="jhipsterSampleApplicationReactApp.operation.date">Date</Translate>
            </span>
          </dt>
          <dd>{formatDate(operationEntity.date, APP_DATE_FORMAT)}</dd>
          <dt>
            <span>
              <Translate contentKey="jhipsterSampleApplicationReactApp.operation.description">Description</Translate>
            </span>
          </dt>
          <dd>{operationEntity.description}</dd>
          <dt>
            <span>
              <Translate contentKey="jhipsterSampleApplicationReactApp.operation.amount">Amount</Translate>
            </span>
          </dt>
          <dd>{operationEntity.amount}</dd>
          <dt>
            <Translate contentKey="jhipsterSampleApplicationReactApp.operation.bankAccount">Bank Account</Translate>
          </dt>
          <dd>{operationEntity.bankAccount ? operationEntity.bankAccount.name : ''}</dd>
          <dt>
            <Translate contentKey="jhipsterSampleApplicationReactApp.operation.label">Label</Translate>
          </dt>
          <dd>
            {operationEntity.labels
              ? operationEntity.labels.map((val, i) => (
                  <span key={val.id}>
                    <a>{val.label}</a>
                    {operationEntity.labels && i === operationEntity.labels.length - 1 ? '' : ', '}
                  </span>
                ))
              : null}
          </dd>
        </dl>
        <Link to="/operation" replace className="btn btn-info" data-cy="entityDetailsBackButton">
          <FontAwesomeIcon icon="arrow-left" />{' '}
          <span className="d-none d-md-inline">
            <Translate contentKey="entity.action.back">Back</Translate>
          </span>
        </Link>
        &nbsp;
        <Link to={`/operation/${operationEntity.id}/edit`} replace className="btn btn-primary">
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
          <OperationDeleteDialog
            id={operationEntity.id}
            onClose={() => setShowDeleteDialog(false)}
            onDeleted={() => navigate('/operation')}
          />
        ) : null}
      </Col>
    </Row>
  );
};

export default OperationDetail;
