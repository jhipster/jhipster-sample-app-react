import { Button, Modal, ModalBody, ModalFooter, ModalHeader, Table } from 'react-bootstrap';
import { Translate } from 'react-jhipster';

import { type HealthCheck } from 'app/shared/jhipster/health.model';
import { labelText } from 'app/shared/util/label-utils';

type HealthModalProps = {
  handleClose: () => void;
  healthObject?: HealthCheck;
  showModal: boolean;
};

const HealthModal = ({ handleClose, healthObject, showModal }: HealthModalProps) => {
  const details = healthObject?.details ?? [];
  return (
    <Modal show={showModal} onHide={handleClose}>
      <ModalHeader closeButton id="showHealthLabel">
        {healthObject && labelText(healthObject.label)}
        {healthObject?.sublabel ? ` - ${healthObject.sublabel}` : ''}
      </ModalHeader>
      <ModalBody>
        <h5>
          <Translate contentKey="health.details.properties">Properties</Translate>
        </h5>
        <Table striped responsive aria-describedby="showHealthLabel">
          <thead>
            <tr>
              <th>
                <Translate contentKey="health.details.name">Name</Translate>
              </th>
              <th>
                <Translate contentKey="health.details.value">Value</Translate>
              </th>
            </tr>
          </thead>
          <tbody>
            {details.map(({ key, value }) => (
              <tr key={key}>
                <td>{key}</td>
                <td>{value}</td>
              </tr>
            ))}
          </tbody>
        </Table>
        {healthObject?.error && (
          <>
            <h4>
              <Translate contentKey="health.details.error">Error</Translate>
            </h4>
            <pre>{healthObject.error}</pre>
          </>
        )}
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" className="float-start" onClick={handleClose}>
          Done
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default HealthModal;
