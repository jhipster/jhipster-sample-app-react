import { useEffect, useMemo, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { Translate, ValidatedField, ValidatedForm, isNumber, translate } from 'react-jhipster';
import { Link, useNavigate, useParams } from 'react-router';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { getFieldErrorMessage } from 'app/config/notification-middleware';
import { useAppDispatch, useAppSelector } from 'app/config/store';
import { getUsers } from 'app/shared/reducers/user-management';
import { leaveWhenNotFound } from 'app/shared/util/entity-utils';

import { createEntity, getEntity, reset, updateEntity } from './bank-account.reducer';

export const BankAccountUpdate = () => {
  const dispatch = useAppDispatch();

  const navigate = useNavigate();

  const { id } = useParams<'id'>();
  const isNew = id === undefined;

  const users = useAppSelector(state => state.users.users);
  const bankAccountEntity = useAppSelector(state => state.bankAccount.entity);
  const loading = useAppSelector(state => state.bankAccount.loading);
  const updating = useAppSelector(state => state.bankAccount.updating);
  const updateSuccess = useAppSelector(state => state.bankAccount.updateSuccess);
  const fieldErrors = useAppSelector(state => state.bankAccount.fieldErrors);
  // The fields changed since the server refused them, whose rules show again.
  const [changedFields, setChangedFields] = useState<string[]>([]);
  // A field the server refused is marked invalid, with the message of its error, until its value changes.
  const serverErrorProps = (name: string) => {
    const fieldError = changedFields.includes(name) ? undefined : fieldErrors?.find(({ field }) => field === name);
    return {
      error: fieldError ? { type: 'server', message: getFieldErrorMessage(fieldError) } : undefined,
      onChange: () => setChangedFields(fields => [...fields, name]),
    };
  };

  const handleClose = () => {
    navigate('/bank-account');
  };

  useEffect(() => {
    if (isNew) {
      dispatch(reset());
    } else {
      dispatch(getEntity(id)).unwrap().catch(leaveWhenNotFound(navigate));
    }

    dispatch(getUsers({}));
  }, []);

  useEffect(() => {
    if (updateSuccess) {
      handleClose();
    }
  }, [updateSuccess]);

  const saveEntity = values => {
    setChangedFields([]);
    // A field left blank is sent without a value: an empty text is not one of its values.
    if (typeof values.balance === 'string') {
      values.balance = values.balance === '' ? undefined : Number(values.balance);
    }

    const entity = {
      ...bankAccountEntity,
      ...values,
      user: users.find(it => it.id.toString() === values.user?.toString()),
    };

    if (isNew) {
      dispatch(createEntity(entity));
    } else {
      dispatch(updateEntity(entity));
    }
  };

  // The values change with the record only: the form is filled again only then.
  const defaultValues = useMemo(
    () =>
      isNew
        ? {}
        : {
            ...bankAccountEntity,
            user: bankAccountEntity?.user?.id,
          },
    [isNew, bankAccountEntity],
  );

  return (
    <div>
      <Row className="justify-content-center">
        <Col md="8">
          <h2 id="jhipsterSampleApplicationReactApp.bankAccount.home.createOrEditLabel" data-cy="BankAccountCreateUpdateHeading">
            <Translate contentKey="jhipsterSampleApplicationReactApp.bankAccount.home.createOrEditLabel">
              Create or edit a BankAccount
            </Translate>
          </h2>
        </Col>
      </Row>
      <Row className="justify-content-center">
        <Col md="8">
          {loading ? (
            <p>Loading...</p>
          ) : (
            <ValidatedForm mode="all" defaultValues={defaultValues} onSubmit={saveEntity}>
              {!isNew && (
                <ValidatedField
                  name="id"
                  required
                  readOnly
                  id="bank-account-id"
                  label={translate('global.field.id')}
                  validate={{ required: true }}
                />
              )}
              <ValidatedField
                label={translate('jhipsterSampleApplicationReactApp.bankAccount.name')}
                id="bank-account-name"
                name="name"
                data-cy="name"
                {...serverErrorProps('name')}
                type="text"
                validate={{
                  required: { value: true, message: translate('entity.validation.required') },
                }}
              />
              <ValidatedField
                label={translate('jhipsterSampleApplicationReactApp.bankAccount.balance')}
                id="bank-account-balance"
                name="balance"
                data-cy="balance"
                {...serverErrorProps('balance')}
                type="text"
                validate={{
                  required: { value: true, message: translate('entity.validation.required') },
                  validate: v => isNumber(v) || translate('entity.validation.number'),
                }}
              />
              <ValidatedField
                id="bank-account-user"
                name="user"
                data-cy="user"
                {...serverErrorProps('user')}
                label={translate('jhipsterSampleApplicationReactApp.bankAccount.user')}
                type="select"
              >
                <option value="" key="0" />
                {users.map(otherEntity => (
                  <option value={otherEntity.id} key={otherEntity.id}>
                    {otherEntity.login}
                  </option>
                ))}
              </ValidatedField>
              <Link id="cancel-save" data-cy="entityCreateCancelButton" to="/bank-account" replace className="btn btn-secondary">
                <FontAwesomeIcon icon="ban" />
                &nbsp;
                <Translate contentKey="entity.action.cancel">Cancel</Translate>
              </Link>
              &nbsp;
              <Button variant="primary" id="save-entity" data-cy="entityCreateSaveButton" type="submit" disabled={updating}>
                <FontAwesomeIcon icon="floppy-disk" />
                &nbsp;
                <Translate contentKey="entity.action.save">Save</Translate>
              </Button>
            </ValidatedForm>
          )}
        </Col>
      </Row>
    </div>
  );
};

export default BankAccountUpdate;
