export const API_BASE = "http://127.0.0.1:8000";

export const CATEGORIES = [
  { id: "burgers", label: "Burgers", icon: "🍔" },
  { id: "pizza", label: "Pizza", icon: "🍕" },
  { id: "asian", label: "Asian", icon: "🍜" },
  { id: "desserts", label: "Desserts", icon: "🍰" }
];

export const DISHES = [
  {
    id: 1,
    name: "Classic Beef Burger",
    category: "burgers",
    price: 249,
    veg: false,
    spicy: false,
    fast: true,
    img: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 2,
    name: "Woodfired Margherita",
    category: "pizza",
    price: 389,
    veg: true,
    spicy: false,
    fast: true,
    img: "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 3,
    name: "Spicy Ramen Bowl",
    category: "asian",
    price: 329,
    veg: false,
    spicy: true,
    fast: false,
    img: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 4,
    name: "Firecracker Chicken Burger",
    category: "burgers",
    price: 269,
    veg: false,
    spicy: true,
    fast: true,
    img: "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 5,
    name: "Veggie Truffle Pizza",
    category: "pizza",
    price: 345,
    veg: true,
    spicy: false,
    fast: false,
    img: "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: 6,
    name: "Basque Burnt Cheesecake",
    category: "desserts",
    price: 195,
    veg: true,
    spicy: false,
    fast: true,
    img: "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80"
  }
];

export const DELIVERY_FEE = 59;
export const STORAGE_KEY = "foodhub_flow_cart_v1";

export function peso(n) {
  return `₱${n.toLocaleString("en-PH")}`;
}