import { useEffect, useMemo, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { Translate, ValidatedField, ValidatedForm, isNumber, translate } from 'react-jhipster';
import { Link, useNavigate, useParams } from 'react-router';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { getFieldErrorMessage } from 'app/config/notification-middleware';
import { useAppDispatch, useAppSelector } from 'app/config/store';
import { getEntities as getBankAccounts } from 'app/entities/bank-account/bank-account.reducer';
import { getEntities as getLabels } from 'app/entities/label/label.reducer';
import { convertDateTimeFromServer, convertDateTimeToServer } from 'app/shared/util/date-utils';
import { leaveWhenNotFound, mapIdList } from 'app/shared/util/entity-utils';

import { createEntity, getEntity, updateEntity } from './operation.reducer';

export const OperationUpdate = () => {
  const dispatch = useAppDispatch();

  const navigate = useNavigate();

  const { id } = useParams<'id'>();
  const isNew = id === undefined;

  const bankAccounts = useAppSelector(state => state.bankAccount.entities);
  const labels = useAppSelector(state => state.label.entities);
  const operationEntity = useAppSelector(state => state.operation.entity);
  const loading = useAppSelector(state => state.operation.loading);
  const updating = useAppSelector(state => state.operation.updating);
  const updateSuccess = useAppSelector(state => state.operation.updateSuccess);
  const fieldErrors = useAppSelector(state => state.operation.fieldErrors);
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
    navigate('/operation');
  };

  useEffect(() => {
    if (!isNew) {
      dispatch(getEntity(id)).unwrap().catch(leaveWhenNotFound(navigate));
    }

    dispatch(getBankAccounts({}));
    dispatch(getLabels({}));
  }, []);

  useEffect(() => {
    if (updateSuccess) {
      handleClose();
    }
  }, [updateSuccess]);

  const saveEntity = values => {
    setChangedFields([]);
    // A field left blank is sent without a value: an empty text is not one of its values.
    values.date = convertDateTimeToServer(values.date) ?? undefined;
    if (typeof values.amount === 'string') {
      values.amount = values.amount === '' ? undefined : Number(values.amount);
    }

    const entity = {
      ...operationEntity,
      ...values,
      bankAccount: bankAccounts.find(it => it.id.toString() === values.bankAccount?.toString()),
      labels: mapIdList(values.labels, Number),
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
            ...operationEntity,
            date: convertDateTimeFromServer(operationEntity.date),
            bankAccount: operationEntity?.bankAccount?.id,
            labels: operationEntity?.labels?.map(e => e.id.toString()),
          },
    [isNew, operationEntity],
  );

  return (
    <div>
      <Row className="justify-content-center">
        <Col md="8">
          <h2 id="jhipsterSampleApplicationReactApp.operation.home.createOrEditLabel" data-cy="OperationCreateUpdateHeading">
            <Translate contentKey="jhipsterSampleApplicationReactApp.operation.home.createOrEditLabel">
              Create or edit a Operation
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
                  id="operation-id"
                  label={translate('global.field.id')}
                  validate={{ required: true }}
                />
              )}
              <ValidatedField
                label={translate('jhipsterSampleApplicationReactApp.operation.date')}
                id="operation-date"
                name="date"
                data-cy="date"
                {...serverErrorProps('date')}
                type="datetime-local"
                placeholder="YYYY-MM-DD HH:mm"
                validate={{
                  required: { value: true, message: translate('entity.validation.required') },
                }}
              />
              <ValidatedField
                label={translate('jhipsterSampleApplicationReactApp.operation.description')}
                id="operation-description"
                name="description"
                data-cy="description"
                {...serverErrorProps('description')}
                type="text"
              />
              <ValidatedField
                label={translate('jhipsterSampleApplicationReactApp.operation.amount')}
                id="operation-amount"
                name="amount"
                data-cy="amount"
                {...serverErrorProps('amount')}
                type="text"
                validate={{
                  required: { value: true, message: translate('entity.validation.required') },
                  validate: v => isNumber(v) || translate('entity.validation.number'),
                }}
              />
              <ValidatedField
                id="operation-bankAccount"
                name="bankAccount"
                data-cy="bankAccount"
                {...serverErrorProps('bankAccount')}
                label={translate('jhipsterSampleApplicationReactApp.operation.bankAccount')}
                type="select"
              >
                <option value="" key="0" />
                {bankAccounts.map(otherEntity => (
                  <option value={otherEntity.id} key={otherEntity.id}>
                    {otherEntity.name}
                  </option>
                ))}
              </ValidatedField>
              <ValidatedField
                label={translate('jhipsterSampleApplicationReactApp.operation.label')}
                id="operation-label"
                data-cy="label"
                type="select"
                multiple
                name="labels"
                {...serverErrorProps('labels')}
              >
                <option value="" key="0" />
                {labels.map(otherEntity => (
                  <option value={otherEntity.id} key={otherEntity.id}>
                    {otherEntity.label}
                  </option>
                ))}
              </ValidatedField>
              <Link id="cancel-save" data-cy="entityCreateCancelButton" to="/operation" replace className="btn btn-secondary">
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

export default OperationUpdate;
