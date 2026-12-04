import { useEffect, useState } from 'react';
import { Badge, Button, Table } from 'react-bootstrap';
import { Translate, translate } from 'react-jhipster';

import { faArrowsRotate, faEye } from '@fortawesome/free-solid-svg-icons';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { useAppDispatch, useAppSelector } from 'app/config/store';
import { type HealthCheck } from 'app/shared/jhipster/health.model';
import PageTitle from 'app/shared/layout/page-title';
import { labelText } from 'app/shared/util/label-utils';
import { getSystemHealth } from '../administration.reducer';

import HealthModal from './health-modal';

export const HealthPage = () => {
  const [healthObject, setHealthObject] = useState<HealthCheck>();
  const [showModal, setShowModal] = useState(false);
  const dispatch = useAppDispatch();

  const checks = useAppSelector(state => state.administration.health);
  const isFetching = useAppSelector(state => state.administration.loading);

  useEffect(() => {
    dispatch(getSystemHealth());
  }, []);

  const fetchSystemHealth = () => dispatch(getSystemHealth());

  const getSystemHealthInfo = (check: HealthCheck) => () => {
    setShowModal(true);
    setHealthObject(check);
  };

  const handleClose = () => setShowModal(false);

  const renderModal = () => <HealthModal healthObject={healthObject} handleClose={handleClose} showModal={showModal} />;

  return (
    <div>
      <PageTitle title={translate('health.title')} />
      <h2>
        <span id="health-page-heading" data-cy="healthPageHeading">
          <Translate contentKey="health.title">Health Checks</Translate>
        </span>
        <Button onClick={fetchSystemHealth} variant="primary" className="float-end" disabled={isFetching}>
          <FontAwesomeIcon icon={faArrowsRotate} />
          &nbsp;
          <Translate component="span" contentKey="health.refresh.button">
            Refresh
          </Translate>
        </Button>
      </h2>
      <Table responsive striped id="healthCheck" aria-describedby="health-page-heading">
        <thead>
          <tr>
            <th scope="col">
              <Translate contentKey="health.table.service">Service Name</Translate>
            </th>
            <th scope="col" className="text-center">
              <Translate contentKey="health.table.status">Status</Translate>
            </th>
            <th scope="col" className="text-center">
              <Translate contentKey="health.details.details">Details</Translate>
            </th>
          </tr>
        </thead>
        <tbody>
          {checks.map(check => (
            <tr key={check.id}>
              <td>
                <span>{labelText(check.label)}</span>
                {check.sublabel ? ` - ${check.sublabel}` : ''}
              </td>
              <td className="text-center">
                <Badge bg={check.healthy ? 'success' : 'danger'}>{labelText(check.status)}</Badge>
              </td>
              <td className="text-center">
                {(check.details || check.error) && (
                  <a className="hand" onClick={getSystemHealthInfo(check)}>
                    <FontAwesomeIcon icon={faEye} />
                  </a>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </Table>
      {renderModal()}
    </div>
  );
};

export default HealthPage;
