/* Petecho — shop grid, product detail, wishlist */
(function () {
  "use strict";
  const { PESO, esc, toast, gate } = PE;

  function cartAdd(productId, qty) {
    if (!gate()) return;
    const s = DB.session();
    if (s.role === "admin") return toast("Admin accounts cannot shop.", "warn");
    const p = DB.productById(productId);
    if (!p || !p.active) return toast("This product is unavailable.", "error");
    if (p.stock <= 0) return toast("Out of stock — check back after restocking.", "error");
    const cart = DB.cart(s.id);
    const line = cart.find((c) => c.id === productId);
    const nextQty = (line ? line.qty : 0) + (qty || 1);
    if (nextQty > p.stock) return toast(`Only ${p.stock} left in stock.`, "warn");
    if (line) line.qty = nextQty;
    else cart.push({ id: p.id, name: p.name, price: p.price, icon: p.icon, image: p.image || "", qty: qty || 1 });
    DB.saveCart(s.id, cart);
    PE.buildNav();
    toast(`${p.name} added to cart.`, "success");
  }

  function wishToggle(productId) {
    if (!gate()) return;
    const s = DB.session();
    const list = DB.wishlist(s.id);
    const idx = list.indexOf(productId);
    if (idx > -1) list.splice(idx, 1);
    else list.push(productId);
    DB.saveWishlist(s.id, list);
    toast(idx > -1 ? "Removed from wishlist." : "Saved to wishlist.", "success");
    document.dispatchEvent(new CustomEvent("pe:wishlist"));
  }

  function stockPill(p) {
    if (!p.active) return `<span class="pill pill-danger">Unavailable</span>`;
    if (p.stock <= 0) return `<span class="pill pill-danger">Out of Stock</span>`;
    if (p.stock <= 10) return `<span class="pill pill-warn">Only ${p.stock} left</span>`;
    return `<span class="pill pill-success">In stock</span>`;
  }

  function card(p) {
    const s = DB.session();
    const wished = s ? DB.wishlist(s.id).includes(p.id) : false;
    const soldOut = p.stock <= 0 || !p.active;
    return `<article class="card card-hover product-card" data-aos="fade-up">
      <div class="product-media">${p.image ? `<img src="${p.image}" alt="${esc(p.name)}">` : `<i class="fa-solid ${esc(p.icon || "fa-box")}"></i>`}</div>
      <div class="row-between">
        <h3 style="margin:0">${esc(p.name)}</h3>
        ${stockPill(p)}
      </div>
      <p class="small">${esc(p.description).slice(0, 110)}…</p>
      <div class="row-between">
        <span class="price">${PESO(p.price)}</span>
        <button class="icon-btn" data-wish="${p.id}" aria-label="Toggle wishlist"><i class="${wished ? "fa-solid" : "fa-regular"} fa-heart"></i></button>
      </div>
      <div class="row">
        <button class="btn btn-sm ${soldOut ? "disabled" : ""}" data-add="${p.id}"><i class="fa-solid fa-cart-plus"></i> Add to cart</button>
        <a class="btn btn-sm btn-ghost" href="/product.html?id=${p.id}">Details</a>
      </div>
    </article>`;
  }

  function initShop() {
    const grid = document.getElementById("shop-grid");
    if (!grid) return;
    const search = document.getElementById("shop-search");
    const sort = document.getElementById("shop-sort");

    function render() {
      let items = DB.products().filter((p) => p.active !== false);
      const q = (search && search.value.trim().toLowerCase()) || "";
      if (q) items = items.filter((p) => (p.name + " " + p.description).toLowerCase().includes(q));
      const by = sort ? sort.value : "featured";
      if (by === "low") items.sort((a, b) => a.price - b.price);
      if (by === "high") items.sort((a, b) => b.price - a.price);
      if (by === "name") items.sort((a, b) => a.name.localeCompare(b.name));
      grid.innerHTML = items.length ? items.map(card).join("") : `<div class="empty" style="grid-column:1/-1"><i class="fa-solid fa-store"></i>No products match your search.</div>`;
    }
    render();
    search && search.addEventListener("input", render);
    sort && sort.addEventListener("change", render);
    document.addEventListener("pe:wishlist", render);
    grid.addEventListener("click", (e) => {
      const a = e.target.closest("[data-add]");
      const w = e.target.closest("[data-wish]");
      if (a) cartAdd(a.dataset.add, 1);
      if (w) wishToggle(w.dataset.wish);
    });
  }

  function initProduct() {
    const mount = document.getElementById("product-detail");
    if (!mount) return;
    const id = new URLSearchParams(location.search).get("id");
    const p = DB.productById(id) || DB.products()[0];
    if (!p) return (mount.innerHTML = `<div class="empty">Product not found.</div>`);
    document.title = p.name + " — Petecho";
    let qty = 1;
    const soldOut = p.stock <= 0 || !p.active;

    mount.innerHTML = `
      <div class="grid" style="grid-template-columns:1fr 1fr;gap:2rem" id="pd-grid">
        <div class="card" data-aos="fade-right">
          <div class="product-media" style="aspect-ratio:1;font-size:6rem">${p.image ? `<img src="${p.image}" alt="${esc(p.name)}">` : `<i class="fa-solid ${esc(p.icon)}"></i>`}</div>
        </div>
        <div data-aos="fade-left">
          <span class="pill pill-primary">${esc(p.category || "Petecho")}</span>
          <h1 style="font-size:2.2rem">${esc(p.name)}</h1>
          <div class="row"><span class="price" style="font-size:1.8rem">${PESO(p.price)}</span> ${stockPill(p)}</div>
          <p class="mt-2">${esc(p.description)}</p>
          <ul class="grid" style="list-style:none;padding:0;gap:.5rem">
            ${(p.features || []).map((f) => `<li><i class="fa-solid fa-circle-check" style="color:var(--success)"></i> ${esc(f)}</li>`).join("")}
          </ul>
          <div class="row mt-3">
            <div class="qty"><button data-q="-1" aria-label="Decrease quantity">−</button><span id="pd-qty">1</span><button data-q="1" aria-label="Increase quantity">+</button></div>
            <button class="btn ${soldOut ? "disabled" : ""}" id="pd-add"><i class="fa-solid fa-cart-plus"></i> Add to cart</button>
            <button class="btn btn-ghost ${soldOut ? "disabled" : ""}" id="pd-buy"><i class="fa-solid fa-bolt"></i> Buy now</button>
            <button class="icon-btn" id="pd-wish" aria-label="Toggle wishlist"><i class="fa-regular fa-heart"></i></button>
          </div>
          <p class="small muted mt-2"><i class="fa-solid fa-truck-fast"></i> Ships nationwide · 1-year warranty · 7-day returns</p>
        </div>
      </div>
      <h2 class="mt-3">You may also like</h2>
      <div class="grid grid-3" id="related"></div>`;

    const related = DB.products().filter((x) => x.id !== p.id && x.active !== false).slice(0, 3);
    document.getElementById("related").innerHTML = related.map(card).join("");

    const applyLayout = () => (document.getElementById("pd-grid").style.gridTemplateColumns = matchMedia("(max-width: 860px)").matches ? "1fr" : "1fr 1fr");
    applyLayout();
    matchMedia("(max-width: 860px)").addEventListener("change", applyLayout);

    mount.addEventListener("click", (e) => {
      const q = e.target.closest("[data-q]");
      if (q) {
        qty = Math.max(1, qty + Number(q.dataset.q));
        document.getElementById("pd-qty").textContent = qty;
      }
      if (e.target.closest("#pd-add")) cartAdd(p.id, qty);
      if (e.target.closest("#pd-buy")) {
        cartAdd(p.id, qty);
        if (DB.isLoggedIn()) setTimeout(() => (location.href = "/checkout.html"), 600);
      }
      if (e.target.closest("#pd-wish")) wishToggle(p.id);
      const a = e.target.closest("[data-add]");
      const w = e.target.closest("[data-wish]");
      if (a) cartAdd(a.dataset.add, 1);
      if (w) wishToggle(w.dataset.wish);
    });
  }

  function initFeatured() {
    const mount = document.getElementById("featured-products");
    if (!mount) return;
    const ids = DB.content().featured || [];
    const items = DB.products().filter((p) => p.active !== false && (!ids.length || ids.includes(p.id)));
    mount.innerHTML = (items.length ? items : DB.products().slice(0, 3)).map(card).join("");
    mount.addEventListener("click", (e) => {
      const a = e.target.closest("[data-add]");
      const w = e.target.closest("[data-wish]");
      if (a) cartAdd(a.dataset.add, 1);
      if (w) wishToggle(w.dataset.wish);
    });
  }

  function initWishlist() {
    const mount = document.getElementById("wishlist-grid");
    if (!mount) return;
    const s = PE.requireAuth();
    if (!s) return;
    function render() {
      const ids = DB.wishlist(s.id);
      const items = ids.map((id) => DB.productById(id)).filter(Boolean);
      mount.innerHTML = items.length
        ? items
            .map(
              (p) => `<article class="card card-hover product-card">
        <div class="product-media">${p.image ? `<img src="${p.image}" alt="${esc(p.name)}">` : `<i class="fa-solid ${esc(p.icon)}"></i>`}</div>
        <h3 style="margin:0">${esc(p.name)}</h3>
        <span class="price">${PESO(p.price)}</span>
        <div class="row">
          <button class="btn btn-sm" data-move="${p.id}"><i class="fa-solid fa-cart-plus"></i> Move to cart</button>
          <button class="btn btn-sm btn-ghost" data-wish="${p.id}">Remove</button>
        </div></article>`
            )
            .join("")
        : `<div class="empty" style="grid-column:1/-1"><i class="fa-regular fa-heart"></i>Your wishlist is empty. <a href="/shop.html">Browse the shop</a>.</div>`;
    }
    render();
    document.addEventListener("pe:wishlist", render);
    mount.addEventListener("click", (e) => {
      const m = e.target.closest("[data-move]");
      const w = e.target.closest("[data-wish]");
      if (m) {
        cartAdd(m.dataset.move, 1);
        wishToggle(m.dataset.move);
      } else if (w) wishToggle(w.dataset.wish);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initShop();
    initProduct();
    initFeatured();
    initWishlist();
  });

  window.PEShop = { cartAdd, wishToggle, card };
})();
