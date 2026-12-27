import { peso } from "../data/foodData";

const CATEGORY_OPTIONS = [
  { id: "all", label: "All Dishes" },
  { id: "burgers", label: "Burgers" },
  { id: "pizza", label: "Pizza" },
  { id: "asian", label: "Asian" },
  { id: "desserts", label: "Desserts" }
];

const ATTR_OPTIONS = [
  { id: "veg", label: "Veg" },
  { id: "spicy", label: "Spicy" },
  { id: "under", label: "Under ₱350" },
  { id: "fast", label: "Fast Delivery" }
];

export default function MenuView({
  dishes,
  category,
  searchTerm,
  attrs,
  cartCount,
  cartTotal,
  onCategoryChange,
  onSearchChange,
  onToggleAttr,
  onResetFilters,
  onAddToCart,
  onOpenCart
}) {
  return (
    <section id="view-menu" className="view-section pb-5">
      <div className="container py-4 pb-5 mb-4">
        <div className="row g-4">
          <aside className="col-lg-3">
            <div className="card border-0 shadow-sm rounded-4 p-3 sticky-filter">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h2 className="h5 fw-bold mb-0">Filters</h2>
                <button
                  type="button"
                  className="btn btn-link btn-sm text-decoration-none p-0"
                  onClick={onResetFilters}
                >
                  Reset
                </button>
              </div>

              <input
                type="search"
                className="form-control mb-3"
                placeholder="Search dishes..."
                aria-label="Search dishes"
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
              />

              <div className="small fw-bold text-uppercase text-secondary mb-2">Attributes</div>
              {ATTR_OPTIONS.map((opt) => (
                <div className="form-check mb-1" key={opt.id}>
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id={`flt-${opt.id}`}
                    checked={attrs.includes(opt.id)}
                    onChange={() => onToggleAttr(opt.id)}
                  />
                  <label className="form-check-label" htmlFor={`flt-${opt.id}`}>
                    {opt.label}
                  </label>
                </div>
              ))}

              <div className="small fw-bold text-uppercase text-secondary mt-3 mb-2">Categories</div>
              <div className="list-group list-group-flush">
                {CATEGORY_OPTIONS.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    className={`list-group-item list-group-item-action ${category === cat.id ? "active" : ""}`}
                    onClick={() => onCategoryChange(cat.id)}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>
          </aside>

          <div className="col-lg-9">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h1 className="h3 fw-bold mb-0">Menu</h1>
              <span className="small text-secondary" aria-live="polite">
                {dishes.length} dishes
              </span>
            </div>

            <div className="row g-4">
              {dishes.length ? (
                dishes.map((d) => (
                  <div className="col-sm-6 col-md-4" key={d.id}>
                    <div className="card border-0 shadow-sm rounded-4 overflow-hidden h-100">
                      <div className="dish-thumb">
                        <img src={d.img} alt={d.name} />
                      </div>
                      <div className="card-body d-flex flex-column">
                        <div className="small text-secondary text-uppercase mb-1">{d.category}</div>
                        <h3 className="h6 fw-bold mb-1">{d.name}</h3>
                        <div className="fw-bold mb-3">{peso(d.price)}</div>
                        <button type="button" className="btn btn-sm btn-hub mt-auto" onClick={() => onAddToCart(d)}>
                          + Add to Cart
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="col-12 text-center py-5 text-secondary">No dishes match your filters.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="floating-cart-bar shadow-lg border">
        <div className="container d-flex justify-content-between align-items-center py-2">
          <div className="fw-semibold" aria-live="polite">
            Items: <span>{cartCount}</span> &bull; <span className="text-hub">{peso(cartTotal)}</span>
          </div>
          <button type="button" className="btn btn-hub btn-sm px-3" onClick={onOpenCart}>
            View Cart
          </button>
        </div>
      </div>
    </section>
  );
}