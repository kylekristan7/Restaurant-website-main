import { useEffect, useRef } from "react";
import { Offcanvas } from "bootstrap";
import { peso } from "../data/foodData";

export default function CartDrawer({
  isOpen,
  items,
  count,
  subtotal,
  delivery,
  total,
  onClose,
  onChangeQty,
  onProceedCheckout
}) {
  const drawerRef = useRef(null);
  const instanceRef = useRef(null);

  useEffect(() => {
    const el = drawerRef.current;
    if (!el) return;
    const bsOffcanvas = Offcanvas.getOrCreateInstance(el);
    instanceRef.current = bsOffcanvas;

    const handleHidden = () => onClose();
    el.addEventListener("hidden.bs.offcanvas", handleHidden);
    return () => el.removeEventListener("hidden.bs.offcanvas", handleHidden);
  }, [onClose]);

  useEffect(() => {
    const bsOffcanvas = instanceRef.current;
    if (!bsOffcanvas) return;
    if (isOpen) bsOffcanvas.show();
    else bsOffcanvas.hide();
  }, [isOpen]);

  return (
    <div ref={drawerRef} className="offcanvas offcanvas-end" tabIndex={-1} id="cartOffcanvas" aria-labelledby="cartTitle">
      <div className="offcanvas-header border-bottom">
        <h5 className="offcanvas-title fw-bold" id="cartTitle">
          Your Order (<span aria-live="polite">{count}</span>)
        </h5>
        <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
      </div>

      <div className="offcanvas-body d-flex flex-column">
        <div className="flex-grow-1 overflow-auto">
          {items.length ? (
            items.map((i) => (
              <div className="d-flex justify-content-between align-items-center border-bottom py-2" key={i.id}>
                <div>
                  <div className="fw-semibold">{i.qty}x {i.name}</div>
                  <div className="small text-secondary">{peso(i.price * i.qty)}</div>
                </div>
                <div className="d-flex align-items-center gap-1">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    aria-label="Decrease quantity"
                    onClick={() => onChangeQty(i.id, -1)}
                  >
                    -
                  </button>
                  <span className="px-2 fw-semibold">{i.qty}</span>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-secondary"
                    aria-label="Increase quantity"
                    onClick={() => onChangeQty(i.id, 1)}
                  >
                    +
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center text-secondary py-5">Your cart is empty.</div>
          )}
        </div>

        <div className="border-top pt-3 mt-3">
          <div className="d-flex justify-content-between small text-secondary mb-1">
            <span>Subtotal</span>
            <span>{peso(subtotal)}</span>
          </div>
          <div className="d-flex justify-content-between small text-secondary mb-2">
            <span>Delivery</span>
            <span>{peso(delivery)}</span>
          </div>
          <div className="d-flex justify-content-between fw-bold fs-5 mb-3">
            <span>Total</span>
            <span>{peso(total)}</span>
          </div>
          <button
            type="button"
            className="btn btn-hub w-100 py-2 fw-semibold"
            disabled={!items.length}
            onClick={onProceedCheckout}
          >
            Proceed to Checkout &rarr;
          </button>
        </div>
      </div>
    </div>
  );
}