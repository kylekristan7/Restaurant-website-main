import { useEffect, useRef } from "react";
import { Modal } from "bootstrap";

export default function SuccessModal({ order, onClose }) {
  const modalRef = useRef(null);
  const instanceRef = useRef(null);

  useEffect(() => {
    const el = modalRef.current;
    if (!el) return;
    instanceRef.current = Modal.getOrCreateInstance(el);
    return () => instanceRef.current?.dispose();
  }, []);

  useEffect(() => {
    if (order) instanceRef.current?.show();
    else instanceRef.current?.hide();
  }, [order]);

  return (
    <div ref={modalRef} className="modal fade" tabIndex={-1} aria-hidden="true">
      <div className="modal-dialog modal-dialog-centered">
        <div className="modal-content text-center p-3">
          <div className="modal-body">
            <div className="success-check mx-auto mb-3" aria-hidden="true">&#10003;</div>
            <h3 className="fw-bold mb-1">
              Success! Order <span>{order?.code || "#1042"}</span>
            </h3>
            <p className="text-secondary mb-3">{order?.summary || ""}</p>
            <button type="button" className="btn btn-hub px-4" onClick={onClose}>
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}