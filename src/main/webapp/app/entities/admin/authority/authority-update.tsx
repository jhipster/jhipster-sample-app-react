import { useEffect, useMemo, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { Translate, ValidatedField, ValidatedForm, translate } from 'react-jhipster';
import { Link, useNavigate, useParams } from 'react-router';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { getFieldErrorMessage } from 'app/config/notification-middleware';
import { useAppDispatch, useAppSelector } from 'app/config/store';
import { leaveWhenNotFound } from 'app/shared/util/entity-utils';

import { createEntity, getEntity, reset, updateEntity } from './authority.reducer';

export const AuthorityUpdate = () => {
  const dispatch = useAppDispatch();

  const navigate = useNavigate();

  const { id } = useParams<'id'>();
  const isNew = id === undefined;

  const authorityEntity = useAppSelector(state => state.authority.entity);
  const loading = useAppSelector(state => state.authority.loading);
  const updating = useAppSelector(state => state.authority.updating);
  const updateSuccess = useAppSelector(state => state.authority.updateSuccess);
  const fieldErrors = useAppSelector(state => state.authority.fieldErrors);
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
    navigate('/admin/authority');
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
      ...authorityEntity,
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
            ...authorityEntity,
          },
    [isNew, authorityEntity],
  );

  return (
    <div>
      <Row className="justify-content-center">
        <Col md="8">
          <h2 id="jhipsterSampleApplicationReactApp.adminAuthority.home.createOrEditLabel" data-cy="AuthorityCreateUpdateHeading">
            <Translate contentKey="jhipsterSampleApplicationReactApp.adminAuthority.home.createOrEditLabel">
              Create or edit a Authority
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
              <ValidatedField
                label={translate('jhipsterSampleApplicationReactApp.adminAuthority.name')}
                id="authority-name"
                name="name"
                data-cy="name"
                {...serverErrorProps('name')}
                readOnly={!isNew}
                type="text"
                validate={{
                  required: { value: true, message: translate('entity.validation.required') },
                  maxLength: { value: 50, message: translate('entity.validation.maxlength', { max: 50 }) },
                }}
              />
              <Link id="cancel-save" data-cy="entityCreateCancelButton" to="/admin/authority" replace className="btn btn-secondary">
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

export default AuthorityUpdate;
