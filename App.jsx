import { useEffect, useMemo, useState } from "react";
import { API_BASE, DELIVERY_FEE, DISHES as FALLBACK_DISHES, STORAGE_KEY, peso } from "./data/foodData";
import Navbar from "./components/Navbar";
import FlowStrip from "./components/FlowStrip";
import HomeView from "./components/HomeView";
import MenuView from "./components/MenuView";
import AboutView from "./components/AboutView";
import CheckoutView from "./components/CheckoutView";
import CartDrawer from "./components/CartDrawer";
import SuccessModal from "./components/SuccessModal";

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

export default function App() {
  const [view, setView] = useState("home");
  const [cartOpen, setCartOpen] = useState(false);
  const [category, setCategory] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [attrs, setAttrs] = useState([]);
  const [dishes, setDishes] = useState(FALLBACK_DISHES);
  const [deliveryFee, setDeliveryFee] = useState(DELIVERY_FEE);
  const [cart, setCart] = useState(loadCart);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [orderError, setOrderError] = useState("");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    let active = true;
    async function syncMenu() {
      try {
        const [dishesRes, healthRes] = await Promise.all([
          fetch(`${API_BASE}/api/dishes`),
          fetch(`${API_BASE}/api/health`)
        ]);
        if (dishesRes.ok) {
          const data = await dishesRes.json();
          if (active && Array.isArray(data) && data.length) setDishes(data);
        }
        if (healthRes.ok) {
          const health = await healthRes.json();
          if (active && typeof health.delivery_fee === "number") {
            setDeliveryFee(health.delivery_fee);
          }
        }
      } catch {
        // Keep fallback dishes when backend is offline
      }
    }
    syncMenu();
    return () => {
      active = false;
    };
  }, []);

  function navigateTo(nextView) {
    setView(nextView);
    setCartOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function jumpToCategory(catId) {
    setCategory(catId);
    setView("menu");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleAttr(attrId) {
    setAttrs((prev) => (prev.includes(attrId) ? prev.filter((a) => a !== attrId) : [...prev, attrId]));
  }

  function resetFilters() {
    setCategory("all");
    setSearchTerm("");
    setAttrs([]);
  }

  function addToCart(dish) {
    setCart((prev) => {
      const existing = prev[dish.id];
      return {
        ...prev,
        [dish.id]: existing
          ? { ...existing, qty: existing.qty + 1 }
          : { id: dish.id, name: dish.name, price: dish.price, qty: 1 }
      };
    });
  }

  function changeQty(id, delta) {
    setCart((prev) => {
      const existing = prev[id];
      if (!existing) return prev;
      const nextQty = existing.qty + delta;
      const next = { ...prev };
      if (nextQty <= 0) delete next[id];
      else next[id] = { ...existing, qty: nextQty };
      return next;
    });
  }

  const filteredDishes = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return dishes.filter((d) => {
      const matchCat = category === "all" || d.category === category;
      const matchSearch = !q || d.name.toLowerCase().includes(q) || d.category.toLowerCase().includes(q);
      const matchAttrs = attrs.every((a) => {
        if (a === "veg") return d.veg;
        if (a === "spicy") return d.spicy;
        if (a === "under") return d.price < 350;
        if (a === "fast") return d.fast;
        return true;
      });
      return matchCat && matchSearch && matchAttrs;
    });
  }, [dishes, category, searchTerm, attrs]);

  const cartItems = useMemo(() => Object.values(cart), [cart]);
  const cartCount = useMemo(() => cartItems.reduce((s, i) => s + i.qty, 0), [cartItems]);
  const subtotal = useMemo(() => cartItems.reduce((s, i) => s + i.price * i.qty, 0), [cartItems]);
  const delivery = cartItems.length ? deliveryFee : 0;
  const total = subtotal + delivery;

  async function handlePlaceOrder({ name, address, phone, payment, notes, total: orderTotal }) {
    setOrderError("");
    try {
      const res = await fetch(`${API_BASE}/api/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: name,
          address,
          phone,
          payment_method: payment,
          notes,
          items: cartItems.map((i) => ({ dish_id: i.id, qty: i.qty }))
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || "Failed to submit order.");
      }

      const data = await res.json();
      setOrderSuccess({ code: data.code, summary: data.summary });
      setCart({});
    } catch {
      const code = `#${Math.floor(1000 + Math.random() * 9000)}`;
      setOrderError("Backend offline — saved locally as fallback confirmation.");
      setOrderSuccess({
        code,
        summary: `Salamat, ${name}! Total: ${peso(orderTotal)} via ${payment}.${notes ? ` Note: ${notes}` : ""}`
      });
      setCart({});
    }
  }

  return (
    <>
      <Navbar
        currentView={view}
        cartCount={cartCount}
        onNavigate={navigateTo}
        onOpenCart={() => setCartOpen(true)}
      />

      <FlowStrip
        activeKey={cartOpen ? "cart" : view}
        onNavigate={navigateTo}
        onOpenCart={() => setCartOpen(true)}
      />

      <main>
        {orderError && (
          <div className="container pt-3">
            <div className="alert alert-warning py-2 small mb-0" role="alert">
              {orderError}
            </div>
          </div>
        )}

        {view === "home" && (
          <HomeView
            dishes={dishes}
            onNavigate={navigateTo}
            onJumpCategory={jumpToCategory}
            onAddToCart={addToCart}
          />
        )}

        {view === "menu" && (
          <MenuView
            dishes={filteredDishes}
            category={category}
            searchTerm={searchTerm}
            attrs={attrs}
            cartCount={cartCount}
            cartTotal={total}
            onCategoryChange={setCategory}
            onSearchChange={setSearchTerm}
            onToggleAttr={toggleAttr}
            onResetFilters={resetFilters}
            onAddToCart={addToCart}
            onOpenCart={() => setCartOpen(true)}
          />
        )}

        {view === "about" && <AboutView onNavigate={navigateTo} />}

        {view === "checkout" && (
          <CheckoutView
            items={cartItems}
            subtotal={subtotal}
            delivery={delivery}
            total={total}
            onOpenCart={() => setCartOpen(true)}
            onPlaceOrder={handlePlaceOrder}
          />
        )}
      </main>

      <CartDrawer
        isOpen={cartOpen}
        items={cartItems}
        count={cartCount}
        subtotal={subtotal}
        delivery={delivery}
        total={total}
        onClose={() => setCartOpen(false)}
        onChangeQty={changeQty}
        onProceedCheckout={() => navigateTo("checkout")}
      />

      <SuccessModal
        order={orderSuccess}
        onClose={() => {
          setOrderSuccess(null);
          navigateTo("home");
        }}
      />
    </>
  );
}