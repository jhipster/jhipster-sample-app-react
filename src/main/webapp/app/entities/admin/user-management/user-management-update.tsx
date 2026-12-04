import { useEffect, useMemo, useState } from 'react';
import { Button, Col, Row } from 'react-bootstrap';
import { Translate, ValidatedField, ValidatedForm, isEmail, translate } from 'react-jhipster';
import { Link, useNavigate, useParams } from 'react-router';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { getFieldErrorMessage } from 'app/config/notification-middleware';
import { useAppDispatch, useAppSelector } from 'app/config/store';
import { locales } from 'app/config/translation';
import { getEntities as getAuthorities } from 'app/entities/admin/authority/authority.reducer';
import { leaveWhenNotFound } from 'app/shared/util/entity-utils';

import { createEntity, getEntity, reset, updateEntity } from './user-management.reducer';

export const UserManagementUpdate = () => {
  const dispatch = useAppDispatch();

  const navigate = useNavigate();

  const { id } = useParams<'id'>();
  const isNew = id === undefined;

  const authorities = useAppSelector(state => state.authority.entities);
  const userManagementEntity = useAppSelector(state => state.userManagement.entity);
  const loading = useAppSelector(state => state.userManagement.loading);
  const updating = useAppSelector(state => state.userManagement.updating);
  const updateSuccess = useAppSelector(state => state.userManagement.updateSuccess);
  const fieldErrors = useAppSelector(state => state.userManagement.fieldErrors);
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
  const langKeyValues = locales;

  const handleClose = () => {
    navigate(`/admin/user-management${location.search}`);
  };

  useEffect(() => {
    if (isNew) {
      dispatch(reset());
    } else {
      dispatch(getEntity(id)).unwrap().catch(leaveWhenNotFound(navigate));
    }

    dispatch(getAuthorities({}));
  }, []);

  useEffect(() => {
    if (updateSuccess) {
      handleClose();
    }
  }, [updateSuccess]);

  const saveEntity = values => {
    setChangedFields([]);
    // A field left blank is sent without a value: an empty text is not one of its values.
    if (values.langKey === '') {
      values.langKey = undefined;
    }

    const entity = {
      ...userManagementEntity,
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
        ? {
            activated: true,
            langKey: 'en',
          }
        : {
            ...userManagementEntity,
            authorities: userManagementEntity?.authorities,
          },
    [isNew, userManagementEntity],
  );

  return (
    <div>
      <Row className="justify-content-center">
        <Col md="8">
          <h2 id="userManagement.home.createOrEditLabel" data-cy="UserManagementCreateUpdateHeading">
            <Translate contentKey="userManagement.home.createOrEditLabel">Create or edit a UserManagement</Translate>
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
                label={translate('userManagement.login')}
                id="user-management-login"
                name="login"
                data-cy="login"
                {...serverErrorProps('login')}
                type="text"
                validate={{
                  required: { value: true, message: translate('entity.validation.required') },
                  maxLength: { value: 50, message: translate('entity.validation.maxlength', { max: 50 }) },
                  pattern: {
                    value: new RegExp('^[a-zA-Z0-9!$&*+=?^_`{|}~.-]+@[a-zA-Z0-9-]+(?:\\\\.[a-zA-Z0-9-]+)*$|^[_.@A-Za-z0-9-]+$'), // NOSONAR
                    message: translate('entity.validation.pattern', {
                      pattern: '^[a-zA-Z0-9!$&*+=?^_`{|}~.-]+@[a-zA-Z0-9-]+(?:\\\\.[a-zA-Z0-9-]+)*$|^[_.@A-Za-z0-9-]+$',
                    }),
                  },
                }}
              />
              <ValidatedField
                label={translate('userManagement.firstName')}
                id="user-management-firstName"
                name="firstName"
                data-cy="firstName"
                {...serverErrorProps('firstName')}
                type="text"
                validate={{
                  maxLength: { value: 50, message: translate('entity.validation.maxlength', { max: 50 }) },
                }}
              />
              <ValidatedField
                label={translate('userManagement.lastName')}
                id="user-management-lastName"
                name="lastName"
                data-cy="lastName"
                {...serverErrorProps('lastName')}
                type="text"
                validate={{
                  maxLength: { value: 50, message: translate('entity.validation.maxlength', { max: 50 }) },
                }}
              />
              <ValidatedField
                label={translate('userManagement.email')}
                id="user-management-email"
                name="email"
                data-cy="email"
                {...serverErrorProps('email')}
                type="text"
                validate={{
                  required: { value: true, message: translate('entity.validation.required') },
                  minLength: { value: 5, message: translate('entity.validation.minlength', { min: 5 }) },
                  maxLength: { value: 191, message: translate('entity.validation.maxlength', { max: 191 }) },
                  validate: v => isEmail(v) || translate('global.messages.validate.email.invalid'),
                }}
              />
              <ValidatedField
                label={translate('userManagement.activated')}
                id="user-management-activated"
                name="activated"
                data-cy="activated"
                {...serverErrorProps('activated')}
                check
                type="checkbox"
              />
              <ValidatedField
                label={translate('userManagement.langKey')}
                id="user-management-langKey"
                name="langKey"
                data-cy="langKey"
                {...serverErrorProps('langKey')}
                type="select"
              >
                {langKeyValues.map(value => (
                  <option value={value} key={value}>
                    {value}
                  </option>
                ))}
              </ValidatedField>
              <ValidatedField
                label={translate('userManagement.profiles')}
                id="user-management-authority"
                data-cy="authority"
                type="select"
                multiple
                name="authorities"
                {...serverErrorProps('authorities')}
              >
                {authorities.map(otherEntity => (
                  <option value={otherEntity.name} key={otherEntity.name}>
                    {otherEntity.name}
                  </option>
                ))}
              </ValidatedField>
              <Link id="cancel-save" data-cy="entityCreateCancelButton" to="/admin/user-management" replace className="btn btn-secondary">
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

export default UserManagementUpdate;
