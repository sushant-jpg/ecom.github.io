// Simple data + cart logic with localStorage persistence
const productGrid = document.getElementById("productGrid");
const productModal = document.getElementById("productModal");
const authModal = document.getElementById("authModal");
const cartDrawer = document.getElementById("cartDrawer");
const cartItems = document.getElementById("cartItems");
const cartTotal = document.getElementById("cartTotal");
const cartCount = document.getElementById("cartCount");

const placeholderImg = "https://via.placeholder.com/600x400.png?text=Fresh+Mart";

const localProducts = [
  {
    id: "apple",
    title: "Fresh Red Apples",
    price: 3.99,
    img: "https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?auto=format&fit=crop&w=600&q=80",
    desc: "Crisp and juicy apples sourced from local orchards.",
    category: "produce",
  },
  {
    id: "milk",
    title: "Organic Whole Milk",
    price: 2.49,
    img: "https://images.unsplash.com/photo-1582719478248-70f8b435f90e?auto=format&fit=crop&w=600&q=80",
    desc: "Rich, creamy, pasture-raised organic milk.",
    category: "dairy",
  },
  {
    id: "bread",
    title: "Artisan Sourdough",
    price: 4.29,
    img: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80",
    desc: "Freshly baked sourdough with a crispy crust.",
    category: "bakery",
  },
  {
    id: "eggs",
    title: "Free-Range Eggs (12)",
    price: 3.19,
    img: "https://images.unsplash.com/photo-1517959105821-eaf2591984c2?auto=format&fit=crop&w=600&q=80",
    desc: "Golden yolks from happy free-range hens.",
    category: "dairy",
  },
  {
    id: "coffee",
    title: "Single-Origin Coffee Beans",
    price: 11.99,
    img: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&q=80",
    desc: "Medium roast beans with notes of caramel and citrus.",
    category: "beverages",
  },
  {
    id: "juice",
    title: "Cold-Pressed Orange Juice",
    price: 5.49,
    img: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=600&q=80",
    desc: "Vitamin-packed juice, no added sugar.",
    category: "beverages",
  },
  {
    id: "spinach",
    title: "Baby Spinach (200g)",
    price: 2.29,
    img: "https://images.unsplash.com/photo-1506806732259-39c2d0268443?auto=format&fit=crop&w=600&q=80",
    desc: "Tender leaves perfect for salads and smoothies.",
    category: "produce",
  },
  {
    id: "avocado",
    title: "Hass Avocado (2pc)",
    price: 2.99,
    img: "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=600&q=80",
    desc: "Creamy avocados ripened to perfection.",
    category: "produce",
  },
];

const state = {
  products: [...localProducts],
  cart: JSON.parse(localStorage.getItem("fm_cart") || "{}"),
  authMode: "login",
  selectedProduct: null,
  selectedQty: 1,
};

const saveCart = () => localStorage.setItem("fm_cart", JSON.stringify(state.cart));

const money = (n) => `$${n.toFixed(2)}`;

const renderProducts = (list) => {
  productGrid.innerHTML = "";
  list.forEach((p) => {
    const img = p.img || placeholderImg;
    const div = document.createElement("div");
    div.className = "card product";
    div.innerHTML = `
      <img src="${img}" alt="${p.title}" onerror="this.src='${placeholderImg}'">
      <div class="title">${p.title}</div>
      <div class="price">${money(p.price)}</div>
      <div class="actions">
        <button class="btn ghost" data-id="${p.id}" data-action="view">View</button>
        <button class="btn primary" data-id="${p.id}" data-action="add">Add</button>
      </div>
    `;
    productGrid.appendChild(div);
  });
};

const openProduct = (id) => {
  const product = state.products.find((p) => p.id === id);
  if (!product) return;
  state.selectedProduct = product;
  state.selectedQty = 1;
  productModal.classList.remove("hidden");
  const modalImg = document.getElementById("modalImg");
  modalImg.src = product.img || placeholderImg;
  modalImg.onerror = () => (modalImg.src = placeholderImg);
  document.getElementById("modalTitle").textContent = product.title;
  document.getElementById("modalDesc").textContent = product.desc;
  document.getElementById("modalPrice").textContent = money(product.price);
  document.getElementById("modalQty").textContent = state.selectedQty;
};

const addToCart = (id, qty = 1) => {
  const product = state.products.find((p) => p.id === id);
  if (!product) return;
  state.cart[id] = state.cart[id] || { ...product, qty: 0 };
  state.cart[id].qty += qty;
  saveCart();
  renderCart();
};

const removeFromCart = (id) => {
  delete state.cart[id];
  saveCart();
  renderCart();
};

const updateQty = (id, delta) => {
  if (!state.cart[id]) return;
  state.cart[id].qty = Math.max(1, state.cart[id].qty + delta);
  saveCart();
  renderCart();
};

const renderCart = () => {
  cartItems.innerHTML = "";
  const items = Object.values(state.cart);
  let total = 0;
  items.forEach((item) => {
    total += item.qty * item.price;
    const row = document.createElement("div");
    row.className = "cart-item";
    row.innerHTML = `
      <img src="${item.img}" alt="${item.title}">
      <div>
        <div class="title">${item.title}</div>
        <div class="muted">${money(item.price)} · Qty ${item.qty}</div>
        <div class="muted">${money(item.qty * item.price)}</div>
        <div class="qty-row">
          <button class="qty-btn" data-id="${item.id}" data-delta="-1">-</button>
          <button class="qty-btn" data-id="${item.id}" data-delta="1">+</button>
          <button class="link-btn" data-id="${item.id}" data-remove="1">Remove</button>
        </div>
      </div>
    `;
    cartItems.appendChild(row);
  });
  cartTotal.textContent = money(total);
  cartCount.textContent = items.reduce((a, c) => a + c.qty, 0);
};

const filterProducts = (term) => {
  const t = term.toLowerCase();
  const filtered = state.products.filter((p) => p.title.toLowerCase().includes(t) || p.desc.toLowerCase().includes(t));
  renderProducts(filtered);
};

const filterByCategory = (cat) => {
  if (!cat || cat === "all") return renderProducts(state.products);
  const filtered = state.products.filter((p) => (p.category || "").toLowerCase() === cat.toLowerCase());
  renderProducts(filtered);
};

// Fetch fresh products from a free API (DummyJSON groceries) with graceful fallback
const loadFromApi = async () => {
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 3500);
    const res = await fetch("https://dummyjson.com/products/category/groceries?limit=12", {
      signal: controller.signal,
    });
    clearTimeout(t);
    if (!res.ok) throw new Error("API error");
    const data = await res.json();
    const mapped = (data.products || []).map((p) => ({
      id: `api-${p.id}`,
      title: p.title,
      price: Number(p.price) || 3.99,
      img: (p.images && p.images[0]) || placeholderImg,
      desc: p.description || "Fresh grocery item.",
      category: (p.category || "general").toLowerCase(),
    }));
    if (mapped.length) {
      state.products = mapped;
      renderProducts(state.products);
    }
  } catch (err) {
    console.warn("Using local products due to API error:", err.message);
    state.products = [...localProducts];
    renderProducts(state.products);
  }
};

// Event wiring
productGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = btn.dataset.id;
  const action = btn.dataset.action;
  if (action === "view") openProduct(id);
  if (action === "add") addToCart(id, 1);
});

document.getElementById("modalClose").onclick = () => productModal.classList.add("hidden");
document.getElementById("authClose").onclick = () => authModal.classList.add("hidden");
document.getElementById("cartClose").onclick = () => cartDrawer.classList.add("hidden");
document.getElementById("cartBtn").onclick = () => cartDrawer.classList.remove("hidden");
document.getElementById("loginBtn").onclick = () => authModal.classList.remove("hidden");
document.getElementById("checkoutBtn").onclick = () => alert("Checkout stub: integrate payment/ordering flow.");

document.getElementById("modalAdd").onclick = () => {
  if (!state.selectedProduct) return;
  addToCart(state.selectedProduct.id, state.selectedQty);
  productModal.classList.add("hidden");
};

  productModal.addEventListener("click", (e) => {
    const btn = e.target.closest(".qty-btn");
    if (!btn || !btn.dataset.change) return;
    const change = Number(btn.dataset.change);
    state.selectedQty = Math.max(1, state.selectedQty + change);
    document.getElementById("modalQty").textContent = state.selectedQty;
  });

cartItems.addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const id = btn.dataset.id;
  if (btn.dataset.remove) removeFromCart(id);
  if (btn.dataset.delta) updateQty(id, Number(btn.dataset.delta));
});

document.getElementById("searchBtn").onclick = () => filterProducts(document.getElementById("searchInput").value);
document.getElementById("searchInput").addEventListener("input", (e) => filterProducts(e.target.value));
document.getElementById("searchInput").addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    filterProducts(e.target.value);
  }
});

// Simple nav toggle
const navToggle = document.getElementById("navToggle");
const nav = document.querySelector(".nav");
navToggle.onclick = () => nav.classList.toggle("open");
document.querySelectorAll(".nav a").forEach((link) => {
  link.addEventListener("click", () => nav.classList.remove("open"));
});

// Category filter click
const categoryGrid = document.getElementById("categoryGrid");
categoryGrid.addEventListener("click", (e) => {
  const card = e.target.closest("[data-cat]");
  if (!card) return;
  const cat = card.dataset.cat;
  filterByCategory(cat);
});

// Auth toggle (front-end only)
const authTitle = document.getElementById("authTitle");
const toggleAuth = document.getElementById("toggleAuth");
toggleAuth.onclick = () => {
  state.authMode = state.authMode === "login" ? "register" : "login";
  authTitle.textContent = state.authMode === "login" ? "Login" : "Register";
  document.getElementById("authSubmit").textContent = state.authMode === "login" ? "Login" : "Create Account";
};

document.getElementById("authSubmit").onclick = () => {
  const email = document.getElementById("authEmail").value;
  const pass = document.getElementById("authPass").value;
  if (!email || !pass) return alert("Enter email and password");
  alert(`${state.authMode === "login" ? "Logged in" : "Registered"} as ${email} (mock)`);
  authModal.classList.add("hidden");
};

// Admin: add/update/delete in local data
document.getElementById("admSave").onclick = () => {
  const id = document.getElementById("admId").value.trim() || `p-${Date.now()}`;
  const title = document.getElementById("admTitle").value.trim();
  const price = parseFloat(document.getElementById("admPrice").value);
  const img = document.getElementById("admImg").value.trim();
  const desc = document.getElementById("admDesc").value.trim();
  if (!title || Number.isNaN(price) || !img) return alert("Title, price, and image are required.");
  const existing = state.products.find((p) => p.id === id);
  if (existing) Object.assign(existing, { title, price, img, desc });
  else state.products.push({ id, title, price, img, desc });
  renderProducts(state.products);
  alert("Product saved locally.");
};

document.getElementById("admDelete").onclick = () => {
  const id = document.getElementById("admDeleteId").value.trim();
  if (!id) return alert("Enter product ID");
  state.products = state.products.filter((p) => p.id !== id);
  delete state.cart[id];
  saveCart();
  renderProducts(state.products);
  renderCart();
  alert("Deleted if existed.");
};

// Initialize
renderProducts(state.products);
renderCart();
loadFromApi();

