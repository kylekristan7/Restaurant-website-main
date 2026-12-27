import json
import random
import sqlite3
from pathlib import Path
from typing import Literal

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

DB_PATH = Path(__file__).with_name("foodhub.db")
DELIVERY_FEE = 59

CATEGORIES = [
    {"id": "burgers", "label": "Burgers", "icon": "🍔"},
    {"id": "pizza", "label": "Pizza", "icon": "🍕"},
    {"id": "asian", "label": "Asian", "icon": "🍜"},
    {"id": "desserts", "label": "Desserts", "icon": "🍰"},
]

SEED_DISHES = [
    {
        "id": 1,
        "name": "Classic Beef Burger",
        "category": "burgers",
        "price": 249,
        "veg": False,
        "spicy": False,
        "fast": True,
        "img": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=80",
    },
    {
        "id": 2,
        "name": "Woodfired Margherita",
        "category": "pizza",
        "price": 389,
        "veg": True,
        "spicy": False,
        "fast": True,
        "img": "https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=800&q=80",
    },
    {
        "id": 3,
        "name": "Spicy Ramen Bowl",
        "category": "asian",
        "price": 329,
        "veg": False,
        "spicy": True,
        "fast": False,
        "img": "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?auto=format&fit=crop&w=800&q=80",
    },
    {
        "id": 4,
        "name": "Firecracker Chicken Burger",
        "category": "burgers",
        "price": 269,
        "veg": False,
        "spicy": True,
        "fast": True,
        "img": "https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=800&q=80",
    },
    {
        "id": 5,
        "name": "Veggie Truffle Pizza",
        "category": "pizza",
        "price": 345,
        "veg": True,
        "spicy": False,
        "fast": False,
        "img": "https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=800&q=80",
    },
    {
        "id": 6,
        "name": "Basque Burnt Cheesecake",
        "category": "desserts",
        "price": 195,
        "veg": True,
        "spicy": False,
        "fast": True,
        "img": "https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=800&q=80",
    },
]

app = FastAPI(title="FoodHub API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn


def init_db() -> None:
    with get_conn() as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS dishes (
                id INTEGER PRIMARY KEY,
                name TEXT NOT NULL,
                category TEXT NOT NULL,
                price INTEGER NOT NULL,
                veg INTEGER NOT NULL,
                spicy INTEGER NOT NULL,
                fast INTEGER NOT NULL,
                img TEXT NOT NULL
            )
            """
        )
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS orders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                code TEXT UNIQUE NOT NULL,
                customer_name TEXT NOT NULL,
                address TEXT NOT NULL,
                phone TEXT NOT NULL,
                notes TEXT NOT NULL DEFAULT '',
                payment_method TEXT NOT NULL,
                items_json TEXT NOT NULL,
                subtotal INTEGER NOT NULL,
                delivery_fee INTEGER NOT NULL,
                total INTEGER NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        count = conn.execute("SELECT COUNT(*) AS cnt FROM dishes").fetchone()["cnt"]
        if count == 0:
            conn.executemany(
                """
                INSERT INTO dishes (id, name, category, price, veg, spicy, fast, img)
                VALUES (:id, :name, :category, :price, :veg, :spicy, :fast, :img)
                """,
                [
                    {**d, "veg": int(d["veg"]), "spicy": int(d["spicy"]), "fast": int(d["fast"])}
                    for d in SEED_DISHES
                ],
            )
        conn.commit()


@app.on_event("startup")
def on_startup() -> None:
    init_db()


class OrderItemIn(BaseModel):
    dish_id: int = Field(..., gt=0)
    qty: int = Field(..., ge=1, le=50)


class OrderIn(BaseModel):
    customer_name: str = Field(..., min_length=2, max_length=120)
    address: str = Field(..., min_length=4, max_length=250)
    phone: str = Field(..., min_length=7, max_length=25)
    notes: str = Field(default="", max_length=300)
    payment_method: Literal["Card", "Cash", "GCash"]
    items: list[OrderItemIn] = Field(..., min_length=1)


@app.get("/api/health")
def health() -> dict:
    return {"status": "ok", "delivery_fee": DELIVERY_FEE}


@app.get("/api/dishes")
def get_dishes(
    category: str = Query(default="all"),
    search: str = Query(default=""),
) -> list[dict]:
    with get_conn() as conn:
        rows = conn.execute("SELECT * FROM dishes ORDER BY id ASC").fetchall()

    q = search.strip().lower()
    out = []
    for r in rows:
        item = {
            "id": r["id"],
            "name": r["name"],
            "category": r["category"],
            "price": r["price"],
            "veg": bool(r["veg"]),
            "spicy": bool(r["spicy"]),
            "fast": bool(r["fast"]),
            "img": r["img"],
        }
        if category != "all" and item["category"] != category:
            continue
        if q and q not in item["name"].lower() and q not in item["category"].lower():
            continue
        out.append(item)
    return out


@app.post("/api/orders", status_code=201)
def create_order(payload: OrderIn) -> dict:
    with get_conn() as conn:
        ids = [i.dish_id for i in payload.items]
        placeholders = ",".join("?" for _ in ids)
        rows = conn.execute(
            f"SELECT id, name, price FROM dishes WHERE id IN ({placeholders})",
            ids,
        ).fetchall()
        dish_map = {r["id"]: dict(r) for r in rows}

        subtotal = 0
        line_items = []
        for i in payload.items:
            dish = dish_map.get(i.dish_id)
            if not dish:
                raise HTTPException(status_code=404, detail=f"Dish {i.dish_id} not found")
            line_total = dish["price"] * i.qty
            subtotal += line_total
            line_items.append({**dish, "qty": i.qty, "line_total": line_total})

        total = subtotal + DELIVERY_FEE
        code = f"#{random.randint(1000, 9999)}"
        while conn.execute("SELECT 1 FROM orders WHERE code = ?", (code,)).fetchone():
            code = f"#{random.randint(1000, 9999)}"

        conn.execute(
            """
            INSERT INTO orders (
                code, customer_name, address, phone, notes,
                payment_method, items_json, subtotal, delivery_fee, total
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                code,
                payload.customer_name.strip(),
                payload.address.strip(),
                payload.phone.strip(),
                payload.notes.strip(),
                payload.payment_method,
                json.dumps(line_items),
                subtotal,
                DELIVERY_FEE,
                total,
            ),
        )
        conn.commit()

    notes_part = f" Note: {payload.notes.strip()}" if payload.notes.strip() else ""
    return {
        "code": code,
        "subtotal": subtotal,
        "delivery_fee": DELIVERY_FEE,
        "total": total,
        "summary": f"Salamat, {payload.customer_name.strip()}! Total: ₱{total:,} via {payload.payment_method}.{notes_part}",
    }
@app.get("/")
def root() -> dict:
    return {"message": "FoodHub API is running", "docs": "/docs"}