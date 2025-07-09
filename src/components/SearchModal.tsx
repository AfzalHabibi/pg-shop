import React from "react";
import { Modal, Button, Form } from "react-bootstrap";
import "../styles/searchModal.css";
interface Props {
  show: boolean;
  onClose: () => void;
}

const SearchModal: React.FC<Props> = ({ show, onClose }) => {
  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Body className="text-center p-4">
        <button type="button" className="btn-close ms-auto" onClick={onClose} />
        <h4 className="mt-3">What are you looking for?</h4>
        <div className="input-group mt-3">
          <Form.Control type="text" placeholder="Search..." />
          <Button className="btn">
            <i className="bi bi-search" />
          </Button>
        </div>
      </Modal.Body>
    </Modal>
  );
};

export default SearchModal;
