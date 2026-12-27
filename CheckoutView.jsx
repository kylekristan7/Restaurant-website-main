import { useState } from "react";
import { peso } from "../data/foodData";

const PAYMENT_OPTIONS = [
  { value: "Card", label: "Card" },
  { value: "Cash", label: "Cash on Delivery" },
  { value: "GCash", label: "GCash" }
];

export default function CheckoutView({ items, subtotal, delivery, total, onOpenCart, onPlaceOrder }) {
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [payment, setPayment] = useState("Card");
  const [validated, setValidated] = useState(false);

  const hasItems = items.length > 0;

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.currentTarget;

    if (!hasItems) {
      onOpenCart();
      return;
    }

    if (!form.checkValidity()) {
      setValidated(true);
      return;
    }

    onPlaceOrder({
      name: name.trim(),
      address: address.trim(),
      phone: phone.trim(),
      notes: notes.trim(),
      payment,
      total
    });

    setName("");
    setAddress("");
    setPhone("");
    setNotes("");
    setPayment("Card");
    setValidated(false);
  }

  return (
    <section id="view-checkout" className="view-section">
      <div className="container py-5">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h1 className="h2 fw-bold mb-0">Checkout</h1>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onOpenCart}>
            Edit Cart
          </button>
        </div>

        <div className="row g-4">
          <div className="col-lg-7">
            <form
              className={`card border-0 shadow-sm rounded-4 p-4 bg-white needs-validation ${validated ? "was-validated" : ""}`}
              noValidate
              onSubmit={handleSubmit}
            >
              <h2 className="h5 fw-bold mb-3">1. Delivery Address</h2>
              <div className="mb-3">
                <label className="form-label" htmlFor="custName">Name</label>
                <input
                  id="custName"
                  type="text"
                  className="form-control"
                  placeholder="Juan Dela Cruz"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
                <div className="invalid-feedback">Please enter your full name.</div>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="custAddress">Address</label>
                <input
                  id="custAddress"
                  type="text"
                  className="form-control"
                  placeholder="Imelda Valley, Palayan City"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
                <div className="invalid-feedback">Please enter a delivery address.</div>
              </div>

              <div className="mb-3">
                <label className="form-label" htmlFor="custPhone">Phone</label>
                <input
                  id="custPhone"
                  type="tel"
                  className="form-control"
                  placeholder="09XX XXX XXXX"
                  pattern="^(09|\+639)\d{9}$|^[0-9\s\-+]{7,15}$"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
                <div className="invalid-feedback">Please enter a valid mobile number.</div>
              </div>

              <div className="mb-4">
                <label className="form-label" htmlFor="orderNotes">Rider Notes (Optional)</label>
                <input
                  id="orderNotes"
                  type="text"
                  className="form-control"
                  placeholder="Landmark, gate code, utensils..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>

              <h2 className="h5 fw-bold mb-3">2. Payment Method</h2>
              <div className="d-flex flex-column gap-2 mb-4">
                {PAYMENT_OPTIONS.map((opt) => (
                  <label key={opt.value} className="pay-option border rounded-3 p-3 d-flex align-items-center gap-2">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={opt.value}
                      checked={payment === opt.value}
                      onChange={() => setPayment(opt.value)}
                    />
                    <span className="fw-semibold">{opt.label}</span>
                  </label>
                ))}
              </div>

              <button type="submit" className="btn btn-hub btn-lg w-100" disabled={!hasItems}>
                Place Order &mdash; <span>{peso(total)}</span>
              </button>
            </form>
          </div>

          <div className="col-lg-5">
            <div className="card border-0 shadow-sm rounded-4 p-4 bg-white">
              <h2 className="h5 fw-bold mb-3">Order Summary</h2>
              <div className="mb-3">
                {hasItems ? (
                  items.map((i) => (
                    <div className="d-flex justify-content-between small py-1 border-bottom" key={i.id}>
                      <span>{i.qty}x {i.name}</span>
                      <span className="fw-semibold">{peso(i.price * i.qty)}</span>
                    </div>
                  ))
                ) : (
                  <div className="text-secondary small">No items in cart.</div>
                )}
              </div>

              <div className="border-top pt-3">
                <div className="d-flex justify-content-between small text-secondary mb-1">
                  <span>Subtotal</span>
                  <span>{peso(subtotal)}</span>
                </div>
                <div className="d-flex justify-content-between small text-secondary mb-2">
                  <span>Delivery</span>
                  <span>{peso(delivery)}</span>
                </div>
                <div className="d-flex justify-content-between fw-bold fs-5">
                  <span>Total</span>
                  <span className="text-hub">{peso(total)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}