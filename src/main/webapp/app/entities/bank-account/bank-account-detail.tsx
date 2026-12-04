import { useEffect, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { Translate } from 'react-jhipster';
import { Link, useNavigate, useParams } from 'react-router';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { useAppDispatch, useAppSelector } from 'app/config/store';
import { leaveWhenNotFound } from 'app/shared/util/entity-utils';

import BankAccountDeleteDialog from './bank-account-delete-dialog';
import { getEntity } from './bank-account.reducer';

export const BankAccountDetail = () => {
  const dispatch = useAppDispatch();

  const { id } = useParams<'id'>();
  const navigate = useNavigate();

  useEffect(() => {
    dispatch(getEntity(id!)).unwrap().catch(leaveWhenNotFound(navigate));
  }, []);

  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const bankAccountEntity = useAppSelector(state => state.bankAccount.entity);
  return (
    <Row className="justify-content-center">
      <Col md="8">
        <h2 data-cy="bankAccountDetailsHeading">
          <Translate contentKey="jhipsterSampleApplicationReactApp.bankAccount.detail.title">BankAccount</Translate>
        </h2>
        <hr />
        <dl className="row-md jh-entity-details">
          <dt>
            <span>
              <Translate contentKey="global.field.id">ID</Translate>
            </span>
          </dt>
          <dd>{bankAccountEntity.id}</dd>
          <dt>
            <span>
              <Translate contentKey="jhipsterSampleApplicationReactApp.bankAccount.name">Name</Translate>
            </span>
          </dt>
          <dd>{bankAccountEntity.name}</dd>
          <dt>
            <span>
              <Translate contentKey="jhipsterSampleApplicationReactApp.bankAccount.balance">Balance</Translate>
            </span>
          </dt>
          <dd>{bankAccountEntity.balance}</dd>
          <dt>
            <Translate contentKey="jhipsterSampleApplicationReactApp.bankAccount.user">User</Translate>
          </dt>
          <dd>{bankAccountEntity.user ? bankAccountEntity.user.login : ''}</dd>
        </dl>
        <Link to="/bank-account" replace className="btn btn-info" data-cy="entityDetailsBackButton">
          <FontAwesomeIcon icon="arrow-left" />{' '}
          <span className="d-none d-md-inline">
            <Translate contentKey="entity.action.back">Back</Translate>
          </span>
        </Link>
        &nbsp;
        <Link to={`/bank-account/${bankAccountEntity.id}/edit`} replace className="btn btn-primary">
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
          <BankAccountDeleteDialog
            id={bankAccountEntity.id}
            onClose={() => setShowDeleteDialog(false)}
            onDeleted={() => navigate('/bank-account')}
          />
        ) : null}
      </Col>
    </Row>
  );
};

export default BankAccountDetail;
