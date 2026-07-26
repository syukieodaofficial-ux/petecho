/* Petecho — order history, order success, profile, subscription */
(function () {
  "use strict";
  const { PESO, esc, toast, modal, confirmDialog, fmtDate, fmtDateTime, sidebar, readFileAsDataURL } = PE;
  const FLOW = ["Pending", "Confirmed", "Preparing", "Shipped", "Delivered"];

  function statusPill(st) {
    const map = { Pending: "pill-warn", Confirmed: "pill-primary", Preparing: "pill-primary", Shipped: "pill-primary", Delivered: "pill-success", Cancelled: "pill-danger" };
    return `<span class="pill ${map[st] || ""}">${esc(st)}</span>`;
  }

  function invoice(o) {
    modal("Invoice " + o.code, `
      <p class="small muted">Issued ${fmtDate(o.createdAt)} · ${esc(o.payment)}</p>
      <div class="table-wrap"><table><thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
      <tbody>${o.items.map((i) => `<tr><td>${esc(i.name)}</td><td>${i.qty}</td><td>${PESO(i.price)}</td><td>${PESO(i.price * i.qty)}</td></tr>`).join("")}</tbody></table></div>
      <div class="summary-row mt-2"><span>Subtotal</span><span>${PESO(o.subtotal)}</span></div>
      <div class="summary-row"><span>Shipping</span><span>${PESO(o.shipping)}</span></div>
      <div class="summary-row summary-total"><span>Total</span><span>${PESO(o.total)}</span></div>
      <p class="small muted mt-2">Deliver to: ${esc([o.address.house, o.address.street, o.address.barangay, o.address.city, o.address.province, o.address.zip].filter(Boolean).join(", "))}</p>
      <button class="btn btn-block" onclick="window.print()"><i class="fa-solid fa-print"></i> Print invoice</button>`);
  }

  /* ---------------- orders page ---------------- */
  function initOrders() {
    const root = document.getElementById("app-shell");
    if (!root || !root.dataset.page || root.dataset.page !== "orders") return;
    const s = PE.requireAuth("customer");
    if (!s) return;

    root.innerHTML = `${sidebar("My Orders", "customer")}
      <main class="app-main" id="main">
        <h1 style="font-size:1.9rem;margin:0">My Orders</h1>
        <p class="muted">Track deliveries, view invoices and cancel pending orders.</p>
        <div class="tabs mt-2" id="order-tabs">
          ${["All", ...FLOW, "Cancelled"].map((t, i) => `<button class="tab ${i === 0 ? "active" : ""}" data-tab="${t}">${t}</button>`).join("")}
        </div>
        <div class="grid" id="order-list"></div>
      </main>`;

    let filter = "All";
    function render() {
      const orders = DB.userOrders(s.id).filter((o) => filter === "All" || o.status === filter);
      document.getElementById("order-list").innerHTML = orders.length
        ? orders
            .map((o) => {
              const idx = FLOW.indexOf(o.status);
              return `<article class="card" data-aos="fade-up">
          <div class="row-between">
            <div><strong>${esc(o.code)}</strong><div class="small muted">${fmtDateTime(o.createdAt)} · ${esc(o.payment)}</div></div>
            <div class="row">${statusPill(o.status)}<strong>${PESO(o.total)}</strong></div>
          </div>
          <div class="mt-2">${o.items.map((i) => `<div class="summary-row"><span>${esc(i.name)} × ${i.qty}</span><span>${PESO(i.price * i.qty)}</span></div>`).join("")}</div>
          ${o.status !== "Cancelled" ? `<ul class="timeline mt-2">${FLOW.map((st, i) => `<li class="${i <= idx ? "done" : ""}"><span class="small">${st}</span></li>`).join("")}</ul>` : ""}
          ${o.tracking ? `<p class="small muted">Tracking number: <strong>${esc(o.tracking)}</strong></p>` : ""}
          <div class="row">
            <button class="btn btn-sm btn-ghost" data-inv="${o.id}"><i class="fa-solid fa-file-invoice"></i> Invoice</button>
            ${o.status === "Pending" ? `<button class="btn btn-sm btn-danger" data-cancel="${o.id}">Cancel order</button>` : ""}
          </div>
        </article>`;
            })
            .join("")
        : `<div class="empty"><i class="fa-solid fa-box-open"></i>No orders in this view. <a href="/shop.html">Shop now</a>.</div>`;
    }
    render();

    document.getElementById("order-tabs").addEventListener("click", (e) => {
      const t = e.target.closest("[data-tab]");
      if (!t) return;
      filter = t.dataset.tab;
      document.querySelectorAll("#order-tabs .tab").forEach((x) => x.classList.toggle("active", x === t));
      render();
    });
    document.getElementById("order-list").addEventListener("click", (e) => {
      const inv = e.target.closest("[data-inv]");
      const can = e.target.closest("[data-cancel]");
      if (inv) invoice(DB.orderById(inv.dataset.inv));
      if (can)
        confirmDialog("Cancel this order?", () => {
          DB.updateOrder(can.dataset.cancel, { status: "Cancelled" });
          DB.notify(s.id, "Order cancelled", "Your order was cancelled successfully.", "order", "warn");
          render();
          toast("Order cancelled.", "success");
        });
    });
  }

  /* ---------------- order success ---------------- */
  function initSuccess() {
    const mount = document.getElementById("success-page");
    if (!mount) return;
    const s = PE.requireAuth();
    if (!s) return;
    const code = new URLSearchParams(location.search).get("code");
    const o = DB.orderById(code);
    if (!o) return (mount.innerHTML = `<div class="empty">Order not found. <a href="/orders.html">View my orders</a></div>`);
    mount.innerHTML = `
      <div class="success-hero">
        <div class="success-check"><i class="fa-solid fa-check"></i></div>
        <h1>Thank you, ${esc(o.address.name.split(" ")[0])}!</h1>
        <p>Your Petecho order has been placed. We've emailed a demo receipt to ${esc(o.userEmail)}.</p>
        <p class="order-code">${esc(o.code)}</p>
        <div class="row" style="justify-content:center">
          <a class="btn" href="/orders.html">Track my order</a>
          <a class="btn btn-ghost" href="/shop.html">Continue shopping</a>
        </div>
      </div>
      <div class="card" style="max-width:560px;margin:0 auto">
        <div class="card-title"><i class="fa-solid fa-receipt"></i> Order summary</div>
        ${o.items.map((i) => `<div class="summary-row"><span>${esc(i.name)} × ${i.qty}</span><span>${PESO(i.price * i.qty)}</span></div>`).join("")}
        <div class="summary-row"><span>Shipping</span><span>${PESO(o.shipping)}</span></div>
        <div class="summary-row summary-total"><span>Total</span><span>${PESO(o.total)}</span></div>
        <div class="kv mt-2"><span>Payment</span><strong>${esc(o.payment)}</strong></div>
        <div class="kv"><span>Status</span>${statusPill(o.status)}</div>
      </div>`;
  }

  /* ---------------- profile ---------------- */
  function initProfile() {
    const root = document.getElementById("app-shell");
    if (!root || root.dataset.page !== "profile") return;
    const s = PE.requireAuth("customer");
    if (!s) return;
    const user = DB.userById(s.id);

    root.innerHTML = `${sidebar("Profile", "customer")}
      <main class="app-main" id="main">
        <h1 style="font-size:1.9rem;margin:0">My Profile</h1>
        <p class="muted">Manage your details, password and saved delivery addresses.</p>
        <div class="grid grid-2 mt-3">
          <form class="card" id="profile-form">
            <div class="card-title"><i class="fa-solid fa-user"></i> Account details</div>
            <div class="center mb-2">
              <img id="avatar" class="pet-avatar" style="width:88px;height:88px;margin:0 auto .8rem" src="${user.photo || "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E"}" alt="Profile picture">
            </div>
            <div class="field"><label for="p-photo">Profile picture</label><input id="p-photo" type="file" accept="image/*"></div>
            <div class="field"><label for="p-name">Full name</label><input id="p-name" value="${esc(user.name)}" required></div>
            <div class="field"><label for="p-email">Email</label><input id="p-email" type="email" value="${esc(user.email)}" required></div>
            <div class="field"><label for="p-mobile">Mobile number</label><input id="p-mobile" value="${esc(user.mobile || "")}"></div>
            <button class="btn btn-block" type="submit">Save changes</button>
          </form>

          <div class="grid">
            <form class="card" id="pass-form">
              <div class="card-title"><i class="fa-solid fa-key"></i> Change password</div>
              <div class="field"><label for="p-old">Current password</label><input id="p-old" type="password" required></div>
              <div class="field"><label for="p-new">New password</label><input id="p-new" type="password" required></div>
              <div class="field"><label for="p-conf">Confirm new password</label><input id="p-conf" type="password" required></div>
              <button class="btn btn-block" type="submit">Update password</button>
            </form>
            <div class="card">
              <div class="card-title"><i class="fa-solid fa-location-dot"></i> Saved addresses</div>
              <div class="grid" id="addr-list"></div>
            </div>
            <div class="card">
              <div class="card-title"><i class="fa-solid fa-right-from-bracket"></i> Session</div>
              <button class="btn btn-danger btn-block" data-logout>Log out</button>
            </div>
          </div>
        </div>
      </main>`;

    function renderAddresses() {
      const list = DB.addresses(s.id);
      document.getElementById("addr-list").innerHTML = list.length
        ? list
            .map(
              (a) => `<div class="kv"><span>${esc([a.house, a.street, a.barangay, a.city].filter(Boolean).join(", "))}</span>
        <button class="icon-btn" data-adel="${a.id}" aria-label="Delete address"><i class="fa-solid fa-trash"></i></button></div>`
            )
            .join("")
        : `<p class="small muted" style="margin:0">No saved addresses yet — they're saved automatically at checkout.</p>`;
    }
    renderAddresses();
    document.getElementById("addr-list").addEventListener("click", (e) => {
      const d = e.target.closest("[data-adel]");
      if (!d) return;
      DB.deleteAddress(d.dataset.adel);
      renderAddresses();
    });

    document.getElementById("profile-form").addEventListener("submit", (e) => {
      e.preventDefault();
      readFileAsDataURL(document.getElementById("p-photo").files[0], (photo) => {
        const patch = {
          name: document.getElementById("p-name").value.trim(),
          email: document.getElementById("p-email").value.trim(),
          mobile: document.getElementById("p-mobile").value.trim(),
        };
        if (photo) {
          patch.photo = photo;
          document.getElementById("avatar").src = photo;
        }
        DB.updateUser(s.id, patch);
        PE.buildNav();
        toast("Profile updated.", "success");
      });
    });

    document.getElementById("pass-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const u = DB.userById(s.id);
      const oldp = document.getElementById("p-old").value;
      const np = document.getElementById("p-new").value;
      const cf = document.getElementById("p-conf").value;
      if (u.password !== oldp) return toast("Current password is incorrect.", "error");
      if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(np)) return toast("New password needs 8+ characters with a letter and a number.", "warn");
      if (np !== cf) return toast("Passwords do not match.", "error");
      DB.updateUser(s.id, { password: np });
      e.target.reset();
      toast("Password updated.", "success");
    });
  }

  /* ---------------- subscription ---------------- */
  function initSubscription() {
    const mount = document.getElementById("sub-page");
    if (!mount) return;
    const price = DB.content().subscriptionPrice;
    const benefits = ["Unlimited GPS Tracking", "Live Camera", "Geofence Alerts", "Location History", "Lost Pet Mode", "Premium Notifications"];

    function render() {
      const s = DB.session();
      const sub = s ? DB.subscription(s.id) : null;
      mount.innerHTML = `
        <div class="grid grid-2" style="align-items:start">
          <div class="card" data-aos="fade-up" style="border:2px solid var(--primary)">
            <span class="pill pill-primary"><i class="fa-solid fa-crown"></i> Most popular</span>
            <h2 class="mt-1">Petecho Premium</h2>
            <div class="row" style="align-items:baseline"><span class="price" style="font-size:2.6rem">${PESO(price)}</span><span class="muted">/month</span></div>
            <ul class="grid mt-2" style="list-style:none;padding:0;gap:.6rem">
              ${benefits.map((b) => `<li><i class="fa-solid fa-circle-check" style="color:var(--success)"></i> ${b}</li>`).join("")}
            </ul>
            ${
              sub && sub.status === "active"
                ? `<div class="pill pill-success mt-2">Active until ${fmtDate(sub.expiresAt)}</div>
                   <button class="btn btn-danger btn-block mt-2" id="cancel-sub">Cancel subscription</button>`
                : sub && sub.status === "pending"
                ? `<div class="pill pill-warn mt-2">Pending admin approval</div>`
                : `<button class="btn btn-block mt-2" id="subscribe">Subscribe now</button>`
            }
            <p class="small muted mt-2 center">Demo billing only — no payment is processed.</p>
          </div>
          <div class="grid">
            <div class="card"><div class="card-title"><i class="fa-solid fa-gift"></i> Free plan</div>
              <p class="small">Basic location refresh every 30 minutes, one pet profile, and order tracking. Perfect for getting started.</p></div>
            <div class="card"><div class="card-title"><i class="fa-solid fa-shield-heart"></i> Why go Premium?</div>
              <p class="small">Premium unlocks second-by-second tracking, unlimited safe zones, the live collar camera feed and instant Lost Pet Mode broadcasting.</p></div>
          </div>
        </div>`;

      const sBtn = document.getElementById("subscribe");
      sBtn &&
        sBtn.addEventListener("click", () => {
          if (!PE.gate()) return;
          const u = DB.userById(DB.session().id);
          DB.subscribe(u);
          DB.notify(u.id, "Subscription requested", "Your Petecho Premium subscription is awaiting approval.", "subscription");
          PE.buildNav();
          toast("Subscription requested — pending approval.", "success");
          render();
        });
      const c = document.getElementById("cancel-sub");
      c &&
        c.addEventListener("click", () =>
          confirmDialog("Cancel Petecho Premium?", () => {
            DB.updateSubscription(sub.id, { status: "cancelled" });
            toast("Subscription cancelled.", "success");
            render();
          })
        );
    }
    render();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initOrders();
    initSuccess();
    initProfile();
    initSubscription();
  });

  window.PEOrders = { statusPill, invoice, FLOW };
})();
