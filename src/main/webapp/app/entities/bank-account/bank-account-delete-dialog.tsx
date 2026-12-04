import { useEffect, useState } from 'react';
import { Button, Modal, ModalBody, ModalFooter, ModalHeader } from 'react-bootstrap';
import { Translate } from 'react-jhipster';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';

import { useAppDispatch, useAppSelector } from 'app/config/store';

import { deleteEntity } from './bank-account.reducer';

export const BankAccountDeleteDialog = ({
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

  const updateSuccess = useAppSelector(state => state.bankAccount.updateSuccess);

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
      <ModalHeader data-cy="bankAccountDeleteDialogHeading" closeButton>
        <Modal.Title>
          <Translate contentKey="entity.delete.title">Confirm delete operation</Translate>
        </Modal.Title>
      </ModalHeader>
      <ModalBody id="jhipsterSampleApplicationReactApp.bankAccount.delete.question">
        <p>
          <Translate contentKey="jhipsterSampleApplicationReactApp.bankAccount.delete.question" interpolate={{ id }}>
            Are you sure you want to delete this BankAccount?
          </Translate>
        </p>
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" onClick={onClose}>
          <FontAwesomeIcon icon="ban" />
          &nbsp;
          <Translate contentKey="entity.action.cancel">Cancel</Translate>
        </Button>
        <Button id="jhi-confirm-delete-bankAccount" data-cy="entityConfirmDeleteButton" variant="danger" onClick={confirmDelete}>
          <FontAwesomeIcon icon="trash" />
          &nbsp;
          <Translate contentKey="entity.action.delete">Delete</Translate>
        </Button>
      </ModalFooter>
    </Modal>
  );
};

export default BankAccountDeleteDialog;
