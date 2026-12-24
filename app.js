const svgPhoto = (title, c1, c2) =>
  "data:image/svg+xml;charset=UTF-8," +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="800" height="600" fill="url(#g)"/>
      <circle cx="400" cy="270" r="115" fill="none" stroke="#fff" stroke-width="10" opacity="0.85"/>
      <circle cx="400" cy="155" r="22" fill="#fff"/>
      <text x="400" y="455" text-anchor="middle" fill="#fff" font-family="sans-serif" font-size="34" font-weight="700">${title}</text>
      <text x="400" y="502" text-anchor="middle" fill="#fff" opacity="0.85" font-family="sans-serif" font-size="22">Atelier Noura</text>
    </svg>
  `);

const PRODUCTS = [
  {
    id: 1,
    name: "Collier Perles d'Eau",
    cat: "collier",
    mat: "Acier inoxydable",
    price: 380,
    img:"img1.jpeg"
  },
  {
    id: 2,
    name: "Bracelet Maille Fine",
    cat: "bracelet",
    mat: "Doré 18k PVD",
    price: 290,
    img:"img2.jpeg"
  },
  {
    id: 3,
    name: "Collier Pierre de Lune",
    cat: "collier",
    mat: "Pierre naturelle",
    price: 450,
    img:"IMG3.jpeg"
  },
  {
    id: 4,
    name: "Joncs Duo Minimal",
    cat: "bracelet",
    mat: "Acier inoxydable",
    price: 340,
    img:"IMG4.jpeg"
  }
];

const formatDH = (n) => `${new Intl.NumberFormat("fr-MA").format(n)} DH`;

let activeCat = "all";
const cart = new Map();

const grid = document.getElementById("grid");
const drawer = document.getElementById("drawer");
const backdrop = document.getElementById("backdrop");
const cartCount = document.getElementById("cart-count");
const cartList = document.getElementById("cart-list");
const cartTotal = document.getElementById("cart-total");
const statusEl = document.getElementById("status");
const phoneInput = document.getElementById("client-phone");

function openDrawer() {
  drawer.classList.add("open");
  backdrop.hidden = false;
}

function closeDrawer() {
  drawer.classList.remove("open");
  backdrop.hidden = true;
}

function renderProducts() {
  const items = activeCat === "all"
    ? PRODUCTS
    : PRODUCTS.filter((p) => p.cat === activeCat);

  grid.innerHTML = items.map((p) => `
    <article class="card">
      <img class="photo" src="${p.img}" alt="${p.name}" />
      <div class="card-body">
        <h3>${p.name}</h3>
        <p class="mat">${p.mat}</p>
        <div class="price-row">
          <strong>${formatDH(p.price)}</strong>
          <button class="btn" type="button" data-add="${p.id}">Ajouter</button>
        </div>
      </div>
    </article>
  `).join("");
}

function changeQty(id, delta) {
  const item = cart.get(id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) cart.delete(id);
  renderCart();
}

function renderCart() {
  let count = 0;
  let total = 0;
  cartList.innerHTML = "";

  for (const item of cart.values()) {
    count += item.qty;
    total += item.qty * item.price;
    cartList.innerHTML += `
      <li class="cart-item">
        <div>
          <div><strong>${item.name}</strong></div>
          <small class="mat">${formatDH(item.price * item.qty)}</small>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" type="button" data-dec="${item.id}">-</button>
          <span>${item.qty}</span>
          <button class="qty-btn" type="button" data-inc="${item.id}">+</button>
        </div>
      </li>
    `;
  }

  if (!count) {
    cartList.innerHTML = `<li class="mat">Votre panier est vide.</li>`;
  }

  cartCount.textContent = count;
  cartTotal.textContent = formatDH(total);
}

grid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-add]");
  if (!btn) return;
  const id = Number(btn.dataset.add);
  const prod = PRODUCTS.find((p) => p.id === id);
  const cur = cart.get(id) || { ...prod, qty: 0 };
  cur.qty += 1;
  cart.set(id, cur);
  statusEl.textContent = "";
  renderCart();
  openDrawer();
});

cartList.addEventListener("click", (e) => {
  const inc = e.target.closest("[data-inc]");
  const dec = e.target.closest("[data-dec]");
  if (inc) changeQty(Number(inc.dataset.inc), 1);
  if (dec) changeQty(Number(dec.dataset.dec), -1);
});

document.querySelectorAll(".filter").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filter").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCat = btn.dataset.cat;
    renderProducts();
  });
});

document.getElementById("open-cart").addEventListener("click", openDrawer);
document.getElementById("close-cart").addEventListener("click", closeDrawer);
backdrop.addEventListener("click", closeDrawer);

document.getElementById("checkout-btn").addEventListener("click", async () => {
  const items = [...cart.values()];
  const phone = phoneInput.value.trim();

  if (!items.length) {
    statusEl.textContent = "Ajoutez au moins un article.";
    return;
  }
  if (!phone) {
    statusEl.textContent = "Entrez votre numéro de téléphone.";
    return;
  }

  try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currency: "MAD", phone, items })
    });
    const data = await res.json();
    statusEl.textContent = `Commande #${data.order_id} confirmée (${formatDH(data.total)}).`;
    cart.clear();
    phoneInput.value = "";
    renderCart();
  } catch {
    statusEl.textContent = "Lancez server.py pour enregistrer la commande.";
  }
});

renderProducts();
renderCart();