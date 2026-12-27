export default function Navbar({ currentView, cartCount, onNavigate, onOpenCart }) {
  const navItems = [
    { id: "home", label: "Home" },
    { id: "menu", label: "Menu" },
    { id: "about", label: "About" },
    { id: "checkout", label: "Checkout" }
  ];

  return (
    <nav className="navbar navbar-expand-lg sticky-top bg-white border-bottom shadow-sm" aria-label="Primary navigation">
      <div className="container">
        <a
          className="navbar-brand fw-bolder fs-4 d-flex align-items-center"
          href="#home"
          onClick={(e) => {
            e.preventDefault();
            onNavigate("home");
          }}
        >
          <span className="logo-dot me-1" aria-hidden="true" />
          Food<span className="text-hub">Hub</span>
        </a>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav mx-auto gap-lg-2 align-items-lg-center">
            {navItems.map((item) => {
              const active = currentView === item.id;
              return (
                <li className="nav-item" key={item.id}>
                  <button
                    type="button"
                    className={`nav-link btn btn-link text-decoration-none px-2 ${active ? "active" : ""}`}
                    aria-current={active ? "page" : undefined}
                    onClick={() => onNavigate(item.id)}
                  >
                    {item.label}
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="d-flex align-items-center gap-2 mt-2 mt-lg-0">
            <button
              type="button"
              className="btn btn-outline-dark btn-sm rounded-pill px-3"
              onClick={onOpenCart}
            >
              Cart{" "}
              <span className="badge bg-hub ms-1" aria-live="polite">
                {cartCount}
              </span>
            </button>
            <button
              type="button"
              className="btn btn-hub btn-sm rounded-pill px-3"
              onClick={() => onNavigate("menu")}
            >
              Order Now
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}