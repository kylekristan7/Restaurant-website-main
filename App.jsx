import { useEffect, useMemo, useState } from "react";
import { DELIVERY_FEE, DISHES, STORAGE_KEY, peso } from "./data/foodData";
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
  const [cart, setCart] = useState(loadCart);
  const [orderSuccess, setOrderSuccess] = useState(null);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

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
    return DISHES.filter((d) => {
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
  }, [category, searchTerm, attrs]);

  const cartItems = useMemo(() => Object.values(cart), [cart]);
  const cartCount = useMemo(() => cartItems.reduce((s, i) => s + i.qty, 0), [cartItems]);
  const subtotal = useMemo(() => cartItems.reduce((s, i) => s + i.price * i.qty, 0), [cartItems]);
  const delivery = cartItems.length ? DELIVERY_FEE : 0;
  const total = subtotal + delivery;

  function handlePlaceOrder({ name, payment, notes, total: orderTotal }) {
    const code = `#${Math.floor(1000 + Math.random() * 9000)}`;
    setOrderSuccess({
      code,
      summary: `Salamat, ${name}! Total: ${peso(orderTotal)} via ${payment}.${notes ? ` Note: ${notes}` : ""}`
    });
    setCart({});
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
        {view === "home" && (
          <HomeView
            dishes={DISHES}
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