import { useEffect, useState } from 'react';
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from 'react-bootstrap';
import { Translate } from 'react-jhipster';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { useAppDispatch, useAppSelector } from 'app/config/store';

import { deleteEntity } from './label.reducer';

export const LabelDeleteDialog = ({
  id,
  onClose,
  onDeleted,
}: {
  /** The identifier of the entity to delete. */
  id: string | number;
  onClose: () => void;
  onDeleted: () => void;
}) => {
  const dispatch = useAppDispatch();

  const [deleting, setDeleting] = useState(false);

  const updateSuccess = useAppSelector(state => state.label.updateSuccess);

  useEffect(() => {
    if (updateSuccess && deleting) {
      setDeleting(false);
      onDeleted();
    }
  }, [updateSuccess]);

  const confirmDelete = () => {
    setDeleting(true);
    dispatch(deleteEntity(id));
  };

  return (
    <Modal show onHide={onClose}>
      <ModalHeader data-cy="labelDeleteDialogHeading" closeButton>
        <Modal.Title>
          <Translate contentKey="entity.delete.title">Confirm delete operation</Translate>
        </Modal.Title>
      </ModalHeader>
      <ModalBody id="jhipsterSampleApplicationReactApp.label.delete.question">
        <p>
          <Translate contentKey="jhipsterSampleApplicationReactApp.label.delete.question" interpolate={{ id }}>
            Are you sure you want to delete this Label?
          </Translate>
        </p>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>
          <FontAwesomeIcon icon="ban" />
          &nbsp;
          <Translate contentKey="entity.action.cancel">Cancel</Translate>
        </Button>
        <Button id="jhi-confirm-delete-label" data-cy="entityConfirmDeleteButton" variant="danger" onClick={confirmDelete}>
          <FontAwesomeIcon icon="trash" />
          &nbsp;
          <Translate contentKey="entity.action.delete">Delete</Translate>
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default LabelDeleteDialog;
