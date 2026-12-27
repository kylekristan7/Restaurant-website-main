import { CATEGORIES, peso } from "../data/foodData";

export default function HomeView({ dishes, onNavigate, onJumpCategory, onAddToCart }) {
  return (
    <section id="view-home" className="view-section">
      <header className="hero-box py-5 border-bottom">
        <div className="container py-3">
          <div className="row align-items-center g-4">
            <div className="col-lg-6">
              <h1 className="display-4 fw-bold mb-3">Delicious Food Delivered</h1>
              <p className="lead text-secondary mb-4">
                Fresh burgers, woodfired mains, Asian bowls, and desserts prepared hot and delivered fast.
              </p>
              <div className="d-flex flex-wrap gap-2">
                <button type="button" className="btn btn-hub btn-lg px-4" onClick={() => onNavigate("menu")}>
                  Browse Menu
                </button>
                <a href="#how-it-works" className="btn btn-outline-dark btn-lg px-4">
                  How It Works
                </a>
              </div>
            </div>
            <div className="col-lg-6">
              <div className="hero-media rounded-4 overflow-hidden border shadow-sm">
                <img
                  src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80"
                  alt="FoodHub featured table spread"
                />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-5">
        <h2 className="h4 fw-bold mb-3">Featured Categories</h2>
        <div className="row g-3 mb-5">
          {CATEGORIES.map((c) => (
            <div className="col-6 col-md-3" key={c.id}>
              <div
                className="card cat-tile border rounded-4 p-3 text-center bg-white"
                role="button"
                tabIndex={0}
                onClick={() => onJumpCategory(c.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onJumpCategory(c.id);
                  }
                }}
              >
                <div className="fs-2 mb-1" aria-hidden="true">{c.icon}</div>
                <div className="fw-semibold">{c.label}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="d-flex justify-content-between align-items-center mb-3">
          <h2 className="h4 fw-bold mb-0">Featured Dishes</h2>
          <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => onNavigate("menu")}>
            View Full Menu &rarr;
          </button>
        </div>

        <div className="row g-4 mb-5">
          {dishes.slice(0, 3).map((d) => (
            <div className="col-md-4" key={d.id}>
              <div className="card border-0 shadow-sm rounded-4 overflow-hidden h-100">
                <div className="dish-thumb">
                  <img src={d.img} alt={d.name} />
                </div>
                <div className="card-body d-flex flex-column">
                  <h3 className="h6 fw-bold mb-1">{d.name}</h3>
                  <div className="mt-auto d-flex justify-content-between align-items-center pt-2">
                    <span className="fw-bold">{peso(d.price)}</span>
                    <button type="button" className="btn btn-sm btn-hub" onClick={() => onAddToCart(d)}>
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div
          id="how-it-works"
          className="p-4 rounded-4 bg-white border d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3"
        >
          <div className="d-flex align-items-center gap-3">
            <div className="avatar-circle" aria-hidden="true">FH</div>
            <div>
              <div className="fw-bold">"Super bilis dumating at mainit pa ang burger!"</div>
              <div className="small text-secondary">
                Marco R. &bull; Verified FoodHub Customer &bull; Open Daily 9AM–10PM
              </div>
            </div>
          </div>
          <button type="button" className="btn btn-hub" onClick={() => onNavigate("menu")}>
            Start Ordering
          </button>
        </div>
      </div>
    </section>
  );
}