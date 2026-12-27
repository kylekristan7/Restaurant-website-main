export default function AboutView({ onNavigate }) {
  return (
    <section id="view-about" className="view-section">
      <div className="container py-5">
        <div className="card border-0 shadow-sm rounded-4 p-4 p-md-5 bg-white">
          <h1 className="fw-bold mb-3">About FoodHub</h1>
          <p className="text-secondary">
            Built around a clean 4-stage ordering flow—discovery, filtering, slide-out cart review,
            and fast checkout—so guests can order in seconds on desktop or mobile.
          </p>
          <button type="button" className="btn btn-hub mt-2 w-auto" onClick={() => onNavigate("menu")}>
            Go to Menu
          </button>
        </div>
      </div>
    </section>
  );
}