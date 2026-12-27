export default function FlowStrip({ activeKey, onNavigate, onOpenCart }) {
  const steps = [
    { key: "home", label: "1. Home", action: () => onNavigate("home") },
    { key: "menu", label: "2. Menu & Filter", action: () => onNavigate("menu") },
    { key: "cart", label: "3. Cart Drawer", action: onOpenCart },
    { key: "checkout", label: "4. Checkout", action: () => onNavigate("checkout") }
  ];

  return (
    <div className="bg-light border-bottom py-2">
      <div className="container d-flex flex-wrap gap-2 align-items-center justify-content-between small">
        <div className="d-flex flex-wrap gap-1" role="group" aria-label="Ordering steps">
          {steps.map((s) => {
            const isActive = activeKey === s.key;
            return (
              <button
                key={s.key}
                type="button"
                className={`btn btn-sm rounded-pill ${isActive ? "btn-hub" : "btn-outline-secondary"}`}
                onClick={s.action}
              >
                {s.label}
              </button>
            );
          })}
        </div>
        <span className="text-secondary">Interactive Wireframe Build</span>
      </div>
    </div>
  );
}