import { useEffect, useMemo, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { Translate, ValidatedField, ValidatedForm, translate } from 'react-jhipster';
import { Link, useNavigate, useParams } from 'react-router';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { getFieldErrorMessage } from 'app/config/notification-middleware';
import { useAppDispatch, useAppSelector } from 'app/config/store';
import { leaveWhenNotFound } from 'app/shared/util/entity-utils';

import { createEntity, getEntity, reset, updateEntity } from './label.reducer';

export const LabelUpdate = () => {
  const dispatch = useAppDispatch();

  const navigate = useNavigate();

  const { id } = useParams<'id'>();
  const isNew = id === undefined;

  const labelEntity = useAppSelector(state => state.label.entity);
  const loading = useAppSelector(state => state.label.loading);
  const updating = useAppSelector(state => state.label.updating);
  const updateSuccess = useAppSelector(state => state.label.updateSuccess);
  const fieldErrors = useAppSelector(state => state.label.fieldErrors);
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
    navigate('/label');
  };

  useEffect(() => {
    if (isNew) {
      dispatch(reset());
    } else {
      dispatch(getEntity(id)).unwrap().catch(leaveWhenNotFound(navigate));
    }
  }, []);

  useEffect(() => {
    if (updateSuccess) {
      handleClose();
    }
  }, [updateSuccess]);

  const saveEntity = values => {
    setChangedFields([]);

    const entity = {
      ...labelEntity,
      ...values,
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
            ...labelEntity,
          },
    [isNew, labelEntity],
  );

  return (
    <div>
      <Row className="justify-content-center">
        <Col md="8">
          <h2 id="jhipsterSampleApplicationReactApp.label.home.createOrEditLabel" data-cy="LabelCreateUpdateHeading">
            <Translate contentKey="jhipsterSampleApplicationReactApp.label.home.createOrEditLabel">Create or edit a Label</Translate>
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
                  id="label-id"
                  label={translate('global.field.id')}
                  validate={{ required: true }}
                />
              )}
              <ValidatedField
                label={translate('jhipsterSampleApplicationReactApp.label.label')}
                id="label-label"
                name="label"
                data-cy="label"
                {...serverErrorProps('label')}
                type="text"
                validate={{
                  required: { value: true, message: translate('entity.validation.required') },
                  minLength: { value: 3, message: translate('entity.validation.minlength', { min: 3 }) },
                }}
              />
              <Link id="cancel-save" data-cy="entityCreateCancelButton" to="/label" replace className="btn btn-secondary">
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

export default LabelUpdate;
