/* Petecho — admin console: users, pets, products, inventory, orders, subs, content, analytics */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", () => {
    const { PESO, esc, toast, modal, confirmDialog, fmtDate, sidebar, readFileAsDataURL } = PE;
    const FLOW = ["Pending", "Confirmed", "Preparing", "Shipped", "Delivered", "Cancelled"];
    const s = PE.requireAuth("admin");
    if (!s) return;

    const root = document.getElementById("app-shell");
    root.innerHTML = `${sidebar("Overview", "admin")}
      <main class="app-main" id="main">
        <div class="row-between">
          <div>
            <div class="admin-topline"><span class="pill admin-badge">Administrator</span></div>
            <h1 style="font-size:1.9rem;margin:0">Petecho Control Center</h1>
            <p class="muted" style="margin:0">Signed in as ${esc(s.email)}</p>
          </div>
        </div>
        <div class="grid grid-3 mt-3" id="admin-stats"></div>
        <section id="analytics" class="grid grid-2 mt-3">
          <div class="chart-card"><h3>Monthly sales &amp; revenue</h3><canvas id="c-revenue"></canvas></div>
          <div class="chart-card"><h3>Product sales</h3><canvas id="c-products"></canvas></div>
          <div class="chart-card"><h3>User growth</h3><canvas id="c-users"></canvas></div>
          <div class="chart-card"><h3>Orders by status</h3><canvas id="c-orders"></canvas></div>
        </section>

        <section id="users" class="card mt-3"><div class="card-title"><i class="fa-solid fa-users"></i> User management</div>
          <div class="toolbar"><input id="u-search" placeholder="Search users…" aria-label="Search users"></div>
          <div class="table-wrap"><table><thead><tr><th>Name</th><th>Email</th><th>Mobile</th><th>Role</th><th>Status</th><th>Joined</th><th>Actions</th></tr></thead><tbody id="u-body"></tbody></table></div>
        </section>

        <section id="pets" class="card mt-3"><div class="card-title"><i class="fa-solid fa-dog"></i> Pet records</div>
          <div class="toolbar"><input id="p-search" placeholder="Search pets or collars…" aria-label="Search pets"></div>
          <div class="table-wrap"><table><thead><tr><th>Pet</th><th>Owner</th><th>Breed</th><th>Collar</th><th>Battery</th><th>Actions</th></tr></thead><tbody id="p-body"></tbody></table></div>
        </section>

        <section id="products" class="card mt-3">
          <div class="row-between"><div class="card-title" style="margin:0"><i class="fa-solid fa-box-open"></i> Product management</div>
            <button class="btn btn-sm" id="add-product"><i class="fa-solid fa-plus"></i> Add product</button></div>
          <div class="table-wrap mt-2"><table><thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr></thead><tbody id="pr-body"></tbody></table></div>
        </section>

        <section id="inventory" class="card mt-3"><div class="card-title"><i class="fa-solid fa-warehouse"></i> Inventory</div>
          <div class="table-wrap"><table><thead><tr><th>Product</th><th>Stock level</th><th>State</th><th>Restock / reduce</th></tr></thead><tbody id="inv-body"></tbody></table></div>
        </section>

        <section id="orders" class="card mt-3"><div class="card-title"><i class="fa-solid fa-receipt"></i> Order management</div>
          <div class="toolbar"><input id="o-search" placeholder="Search order code or customer…" aria-label="Search orders">
            <select id="o-filter"><option>All</option>${FLOW.map((f) => `<option>${f}</option>`).join("")}</select></div>
          <div class="table-wrap"><table><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Payment</th><th>Status</th><th>Tracking</th><th>Actions</th></tr></thead><tbody id="o-body"></tbody></table></div>
        </section>

        <section id="subs" class="card mt-3"><div class="card-title"><i class="fa-solid fa-crown"></i> Subscriptions</div>
          <div class="table-wrap"><table><thead><tr><th>Subscriber</th><th>Plan</th><th>Price</th><th>Status</th><th>Expires</th><th>Actions</th></tr></thead><tbody id="sub-body"></tbody></table></div>
        </section>

        <section id="notifications" class="card mt-3"><div class="card-title"><i class="fa-solid fa-bullhorn"></i> Broadcast notifications</div>
          <form id="bc-form" class="grid grid-2" style="align-items:end">
            <div class="field" style="margin:0"><label for="bc-type">Type</label>
              <select id="bc-type"><option value="announcement">Announcement</option><option value="system">Promotional</option><option value="system">Maintenance notice</option></select></div>
            <div class="field" style="margin:0"><label for="bc-title">Title</label><input id="bc-title" required></div>
            <div class="field" style="grid-column:1/-1;margin:0"><label for="bc-msg">Message</label><textarea id="bc-msg" rows="2" required></textarea></div>
            <button class="btn" type="submit" style="grid-column:1/-1"><i class="fa-solid fa-paper-plane"></i> Broadcast to all users</button>
          </form>
        </section>

        <section id="content" class="card mt-3"><div class="card-title"><i class="fa-solid fa-pen-ruler"></i> Website content</div>
          <form id="content-form" class="grid grid-2">
            <div class="field"><label for="ct-title">Homepage headline</label><input id="ct-title"></div>
            <div class="field"><label for="ct-eyebrow">Homepage eyebrow</label><input id="ct-eyebrow"></div>
            <div class="field" style="grid-column:1/-1"><label for="ct-sub">Homepage subtitle</label><textarea id="ct-sub" rows="2"></textarea></div>
            <div class="field"><label for="ct-price">Premium price (₱/month)</label><input id="ct-price" type="number"></div>
            <div class="field"><label for="ct-email">Contact email</label><input id="ct-email"></div>
            <div class="field"><label for="ct-phone">Contact phone</label><input id="ct-phone"></div>
            <div class="field"><label for="ct-addr">Contact address</label><input id="ct-addr"></div>
            <div class="field" style="grid-column:1/-1"><label for="ct-featured">Featured product IDs (comma separated)</label><input id="ct-featured"></div>
            <div class="field" style="grid-column:1/-1"><label for="ct-faq">FAQs (one per line, format: Question | Answer)</label><textarea id="ct-faq" rows="5"></textarea></div>
            <button class="btn" type="submit" style="grid-column:1/-1">Save content</button>
          </form>
        </section>
      </main>`;

    /* ---------- stats ---------- */
    function renderStats() {
      const users = DB.users().filter((u) => u.role === "customer");
      const orders = DB.orders();
      const products = DB.products();
      const revenue = orders.filter((o) => o.status !== "Cancelled").reduce((a, o) => a + o.total, 0);
      const month = orders.filter((o) => o.status !== "Cancelled" && new Date(o.createdAt).getMonth() === new Date().getMonth());
      const low = products.filter((p) => p.stock > 0 && p.stock <= 10).length;
      const devices = DB.allPets().filter((p) => p.collarId).length;
      const data = [
        ["fa-users", "Total users", users.length],
        ["fa-dog", "Registered pets", DB.allPets().length],
        ["fa-box-open", "Total products", products.length],
        ["fa-receipt", "Total orders", orders.length],
        ["fa-peso-sign", "Monthly revenue", PESO(month.reduce((a, o) => a + o.total, 0))],
        ["fa-crown", "Active subscriptions", DB.subscriptions().filter((x) => x.status === "active").length],
        ["fa-warehouse", "Products in stock", products.filter((p) => p.stock > 0).length],
        ["fa-triangle-exclamation", "Low stock alerts", low],
        ["fa-satellite-dish", "Connected GPS devices", devices],
      ];
      document.getElementById("admin-stats").innerHTML = data
        .map(
          ([i, label, value]) => `<div class="card card-hover admin-stat" data-aos="fade-up">
        <div class="metric"><div class="metric-icon"><i class="fa-solid ${i}"></i></div>
        <div class="stat"><span class="stat-value">${value}</span><span class="stat-label">${label}</span></div></div></div>`
        )
        .join("");
      return { revenue };
    }
    renderStats();

    /* ---------- tables ---------- */
    function renderUsers() {
      const q = (document.getElementById("u-search").value || "").toLowerCase();
      document.getElementById("u-body").innerHTML = DB.users()
        .filter((u) => (u.name + u.email).toLowerCase().includes(q))
        .map(
          (u) => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(u.mobile || "—")}</td>
        <td><span class="pill ${u.role === "admin" ? "pill-primary" : ""}">${esc(u.role)}</span></td>
        <td><span class="pill ${u.status === "active" ? "pill-success" : "pill-danger"}">${esc(u.status)}</span></td>
        <td>${fmtDate(u.createdAt)}</td>
        <td class="row-actions">
          <button class="btn btn-sm btn-ghost" data-uedit="${u.id}">Edit</button>
          <button class="btn btn-sm btn-ghost" data-utoggle="${u.id}">${u.status === "active" ? "Suspend" : "Activate"}</button>
          ${u.role === "admin" ? "" : `<button class="btn btn-sm btn-danger" data-udel="${u.id}">Delete</button>`}
        </td></tr>`
        )
        .join("") || `<tr><td colspan="7" class="muted">No users found.</td></tr>`;
    }

    function renderPets() {
      const q = (document.getElementById("p-search").value || "").toLowerCase();
      document.getElementById("p-body").innerHTML = DB.allPets()
        .filter((p) => (p.name + p.breed + (p.collarId || "")).toLowerCase().includes(q))
        .map((p) => {
          const owner = DB.userById(p.userId);
          return `<tr><td>${esc(p.name)}</td><td>${esc(owner ? owner.name : "Orphaned record")}</td><td>${esc(p.breed)}</td>
          <td>${esc(p.collarId || "—")}</td><td>${p.battery}%</td>
          <td><button class="btn btn-sm btn-danger" data-petdel="${p.id}">Remove</button></td></tr>`;
        })
        .join("") || `<tr><td colspan="6" class="muted">No pets found.</td></tr>`;
    }

    function renderProducts() {
      document.getElementById("pr-body").innerHTML = DB.products()
        .map(
          (p) => `<tr><td>${esc(p.name)}</td><td>${esc(p.category || "—")}</td><td>${PESO(p.price)}</td>
        <td class="${p.stock <= 0 ? "stock-out" : p.stock <= 10 ? "stock-low" : ""}">${p.stock}</td>
        <td><span class="pill ${p.active ? "pill-success" : "pill-danger"}">${p.active ? "Enabled" : "Disabled"}</span></td>
        <td class="row-actions">
          <button class="btn btn-sm btn-ghost" data-predit="${p.id}">Edit</button>
          <button class="btn btn-sm btn-ghost" data-prtoggle="${p.id}">${p.active ? "Disable" : "Enable"}</button>
          <button class="btn btn-sm btn-danger" data-prdel="${p.id}">Delete</button></td></tr>`
        )
        .join("");
      document.getElementById("inv-body").innerHTML = DB.products()
        .map(
          (p) => `<tr><td>${esc(p.name)}</td><td>${p.stock}</td>
        <td>${p.stock <= 0 ? `<span class="pill pill-danger">Out of stock</span>` : p.stock <= 10 ? `<span class="pill pill-warn">Low stock</span>` : `<span class="pill pill-success">Healthy</span>`}</td>
        <td class="row-actions">
          <button class="btn btn-sm btn-ghost" data-stock="${p.id}|-1">−1</button>
          <button class="btn btn-sm btn-ghost" data-stock="${p.id}|1">+1</button>
          <button class="btn btn-sm btn-soft" data-stock="${p.id}|10">Restock +10</button></td></tr>`
        )
        .join("");
    }

    function renderOrders() {
      const q = (document.getElementById("o-search").value || "").toLowerCase();
      const f = document.getElementById("o-filter").value;
      document.getElementById("o-body").innerHTML = DB.orders()
        .slice()
        .sort((a, b) => b.createdAt - a.createdAt)
        .filter((o) => (f === "All" || o.status === f) && (o.code + o.userName).toLowerCase().includes(q))
        .map(
          (o) => `<tr><td><button class="btn btn-sm btn-ghost" data-oview="${o.id}">${esc(o.code)}</button></td>
        <td>${esc(o.userName)}<div class="small muted">${esc(o.userEmail)}</div></td>
        <td>${PESO(o.total)}</td><td>${esc(o.payment)}</td>
        <td><select class="status-select" data-ostatus="${o.id}">${FLOW.map((f2) => `<option ${o.status === f2 ? "selected" : ""}>${f2}</option>`).join("")}</select></td>
        <td>${esc(o.tracking || "—")}</td>
        <td class="row-actions">
          <button class="btn btn-sm btn-success" data-oapprove="${o.id}">Approve</button>
          <button class="btn btn-sm btn-danger" data-oreject="${o.id}">Reject</button>
          <button class="btn btn-sm btn-ghost" data-otrack="${o.id}">Tracking #</button></td></tr>`
        )
        .join("") || `<tr><td colspan="7" class="muted">No orders found.</td></tr>`;
    }

    function renderSubs() {
      document.getElementById("sub-body").innerHTML = DB.subscriptions()
        .map(
          (x) => `<tr><td>${esc(x.userName)}</td><td>${esc(x.plan)}</td><td>${PESO(x.price)}</td>
        <td><span class="pill ${x.status === "active" ? "pill-success" : x.status === "pending" ? "pill-warn" : "pill-danger"}">${esc(x.status)}</span></td>
        <td>${fmtDate(x.expiresAt)}</td>
        <td class="row-actions"><button class="btn btn-sm btn-success" data-sapprove="${x.id}">Approve</button>
        <button class="btn btn-sm btn-danger" data-scancel="${x.id}">Cancel</button></td></tr>`
        )
        .join("") || `<tr><td colspan="6" class="muted">No subscriptions.</td></tr>`;
    }

    function renderAll() {
      renderStats();
      renderUsers();
      renderPets();
      renderProducts();
      renderOrders();
      renderSubs();
    }

    /* ---------- charts ---------- */
    let charts = [];
    function drawCharts() {
      charts.forEach((c) => c.destroy());
      charts = [];
      const css = getComputedStyle(document.documentElement);
      const grid = css.getPropertyValue("--border").trim();
      const text = css.getPropertyValue("--text-muted").trim();
      Chart.defaults.color = text;
      Chart.defaults.borderColor = grid;
      Chart.defaults.font.family = "Inter, sans-serif";

      const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
      const now = new Date();
      const last6 = Array.from({ length: 6 }, (_, i) => new Date(now.getFullYear(), now.getMonth() - 5 + i, 1));
      const orders = DB.orders().filter((o) => o.status !== "Cancelled");
      const revenue = last6.map((d) => orders.filter((o) => new Date(o.createdAt).getMonth() === d.getMonth()).reduce((a, o) => a + o.total, 0));
      const counts = last6.map((d) => orders.filter((o) => new Date(o.createdAt).getMonth() === d.getMonth()).length);
      const labels = last6.map((d) => months[d.getMonth()]);

      charts.push(new Chart(document.getElementById("c-revenue"), {
        type: "line",
        data: { labels, datasets: [
          { label: "Revenue (₱)", data: revenue, borderColor: "#1a6cff", backgroundColor: "rgba(26,108,255,.16)", fill: true, tension: .4 },
          { label: "Orders", data: counts, borderColor: "#12a150", tension: .4 }] },
        options: { responsive: true, maintainAspectRatio: false },
      }));

      const prods = DB.products();
      charts.push(new Chart(document.getElementById("c-products"), {
        type: "bar",
        data: { labels: prods.map((p) => p.name), datasets: [{ label: "Units sold", backgroundColor: "#1a6cff",
          data: prods.map((p) => orders.reduce((a, o) => a + o.items.filter((i) => i.id === p.id).reduce((x, i) => x + i.qty, 0), 0)) }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } },
      }));

      const users = DB.users();
      charts.push(new Chart(document.getElementById("c-users"), {
        type: "line",
        data: { labels, datasets: [
          { label: "Users", data: last6.map((d) => users.filter((u) => u.createdAt <= new Date(d.getFullYear(), d.getMonth() + 1, 0).getTime()).length), borderColor: "#4b8dff", backgroundColor: "rgba(75,141,255,.18)", fill: true, tension: .4 },
          { label: "Subscriptions", data: last6.map((d) => DB.subscriptions().filter((x) => x.startedAt <= new Date(d.getFullYear(), d.getMonth() + 1, 0).getTime()).length), borderColor: "#d98500", tension: .4 }] },
        options: { responsive: true, maintainAspectRatio: false },
      }));

      charts.push(new Chart(document.getElementById("c-orders"), {
        type: "doughnut",
        data: { labels: FLOW, datasets: [{ data: FLOW.map((f) => DB.orders().filter((o) => o.status === f).length),
          backgroundColor: ["#d98500", "#4b8dff", "#1a6cff", "#0b53d6", "#12a150", "#e0333f"] }] },
        options: { responsive: true, maintainAspectRatio: false },
      }));
    }
    drawCharts();
    document.addEventListener("pe:theme", () => setTimeout(drawCharts, 60));

    /* ---------- events ---------- */
    ["u-search", "p-search", "o-search"].forEach((id) =>
      document.getElementById(id).addEventListener("input", () => (id === "u-search" ? renderUsers() : id === "p-search" ? renderPets() : renderOrders()))
    );
    document.getElementById("o-filter").addEventListener("change", renderOrders);

    function productModal(p) {
      const d = p || { name: "", price: 0, stock: 0, category: "", description: "", icon: "fa-box", active: true, features: [] };
      const m = modal(p ? "Edit product" : "Add product", `
        <form id="pr-form">
          <div class="grid grid-2">
            <div class="field"><label for="x-name">Name</label><input id="x-name" required value="${esc(d.name)}"></div>
            <div class="field"><label for="x-cat">Category</label><input id="x-cat" value="${esc(d.category)}"></div>
            <div class="field"><label for="x-price">Price (₱)</label><input id="x-price" type="number" min="0" required value="${d.price}"></div>
            <div class="field"><label for="x-stock">Stock</label><input id="x-stock" type="number" min="0" required value="${d.stock}"></div>
          </div>
          <div class="field"><label for="x-desc">Description</label><textarea id="x-desc" rows="3">${esc(d.description)}</textarea></div>
          <div class="field"><label for="x-img">Product image</label><input id="x-img" type="file" accept="image/*"></div>
          <div class="field checkbox-row"><input id="x-active" type="checkbox" ${d.active ? "checked" : ""}><label for="x-active" style="margin:0">Enabled for sale</label></div>
          <div class="row" style="justify-content:flex-end"><button type="button" class="btn btn-ghost" data-close>Cancel</button><button class="btn" type="submit">Save</button></div>
        </form>`);
      m.el.querySelector("#pr-form").addEventListener("submit", (e) => {
        e.preventDefault();
        readFileAsDataURL(m.el.querySelector("#x-img").files[0], (img) => {
          const data = {
            name: m.el.querySelector("#x-name").value.trim(), category: m.el.querySelector("#x-cat").value.trim(),
            price: Number(m.el.querySelector("#x-price").value), stock: Number(m.el.querySelector("#x-stock").value),
            description: m.el.querySelector("#x-desc").value.trim(), active: m.el.querySelector("#x-active").checked,
          };
          if (img) data.image = img;
          if (p) DB.updateProduct(p.id, data);
          else DB.addProduct({ id: DB.uid("prd"), icon: "fa-box", features: [], image: "", ...data });
          m.close();
          renderAll();
          drawCharts();
          toast("Product saved.", "success");
        });
      });
    }

    document.getElementById("add-product").addEventListener("click", () => productModal(null));

    document.getElementById("main").addEventListener("click", (e) => {
      const find = (a) => e.target.closest("[" + a + "]");
      const ue = find("data-uedit"), ut = find("data-utoggle"), ud = find("data-udel"), pd = find("data-petdel");
      const pe2 = find("data-predit"), pt = find("data-prtoggle"), pdl = find("data-prdel"), st = find("data-stock");
      const oa = find("data-oapprove"), orj = find("data-oreject"), ot = find("data-otrack"), ov = find("data-oview");
      const sa = find("data-sapprove"), sc = find("data-scancel");

      if (ue) {
        const u = DB.userById(ue.dataset.uedit);
        const m = modal("Edit user", `<form id="uf"><div class="field"><label for="uf-n">Name</label><input id="uf-n" value="${esc(u.name)}"></div>
          <div class="field"><label for="uf-e">Email</label><input id="uf-e" value="${esc(u.email)}"></div>
          <div class="field"><label for="uf-m">Mobile</label><input id="uf-m" value="${esc(u.mobile || "")}"></div>
          <div class="field"><label for="uf-r">Role</label><select id="uf-r"><option ${u.role === "customer" ? "selected" : ""}>customer</option><option ${u.role === "admin" ? "selected" : ""}>admin</option></select></div>
          <button class="btn btn-block" type="submit">Save user</button></form>`);
        m.el.querySelector("#uf").addEventListener("submit", (ev) => {
          ev.preventDefault();
          DB.updateUser(u.id, { name: m.el.querySelector("#uf-n").value, email: m.el.querySelector("#uf-e").value, mobile: m.el.querySelector("#uf-m").value, role: m.el.querySelector("#uf-r").value });
          m.close(); renderUsers(); toast("User updated.", "success");
        });
      }
      if (ut) {
        const u = DB.userById(ut.dataset.utoggle);
        DB.updateUser(u.id, { status: u.status === "active" ? "suspended" : "active" });
        renderUsers();
      }
      if (ud) confirmDialog("Delete this user and their pets?", () => { DB.deleteUser(ud.dataset.udel); renderAll(); toast("User deleted.", "success"); });
      if (pd) confirmDialog("Remove this pet record?", () => { DB.deletePet(pd.dataset.petdel); renderAll(); });
      if (pe2) productModal(DB.productById(pe2.dataset.predit));
      if (pt) { const p = DB.productById(pt.dataset.prtoggle); DB.updateProduct(p.id, { active: !p.active }); renderProducts(); }
      if (pdl) confirmDialog("Delete this product?", () => { DB.deleteProduct(pdl.dataset.prdel); renderAll(); drawCharts(); });
      if (st) {
        const [id, delta] = st.dataset.stock.split("|");
        const p = DB.productById(id);
        DB.updateProduct(id, { stock: Math.max(0, p.stock + Number(delta)) });
        renderProducts(); renderStats();
      }
      if (oa) { DB.updateOrder(oa.dataset.oapprove, { status: "Confirmed" }); const o = DB.orderById(oa.dataset.oapprove); DB.notify(o.userId, "Order confirmed", `Order ${o.code} has been confirmed.`, "order"); renderOrders(); toast("Order approved.", "success"); }
      if (orj) { DB.updateOrder(orj.dataset.oreject, { status: "Cancelled" }); const o = DB.orderById(orj.dataset.oreject); DB.notify(o.userId, "Order rejected", `Order ${o.code} was rejected.`, "order", "warn"); renderOrders(); }
      if (ot) {
        const o = DB.orderById(ot.dataset.otrack);
        const m = modal("Assign tracking number", `<form id="tf"><div class="field"><label for="tf-i">Tracking number</label><input id="tf-i" value="${esc(o.tracking || "")}" placeholder="PXPRESS-0000000"></div><button class="btn btn-block">Save</button></form>`);
        m.el.querySelector("#tf").addEventListener("submit", (ev) => { ev.preventDefault(); DB.updateOrder(o.id, { tracking: m.el.querySelector("#tf-i").value }); m.close(); renderOrders(); toast("Tracking number saved.", "success"); });
      }
      if (ov) {
        const o = DB.orderById(ov.dataset.oview);
        modal("Order " + o.code, `<p class="small muted">${esc(o.userName)} · ${esc(o.userEmail)} · ${esc(o.address.mobile)}</p>
          ${o.items.map((i) => `<div class="summary-row"><span>${esc(i.name)} × ${i.qty}</span><span>${PESO(i.price * i.qty)}</span></div>`).join("")}
          <div class="summary-row summary-total"><span>Total</span><span>${PESO(o.total)}</span></div>
          <p class="small mt-2">${esc([o.address.house, o.address.street, o.address.barangay, o.address.city, o.address.province, o.address.zip].filter(Boolean).join(", "))}<br>
          Pin: ${o.address.lat}, ${o.address.lng}<br>Notes: ${esc(o.address.notes || "—")}</p>`);
      }
      if (sa) { DB.updateSubscription(sa.dataset.sapprove, { status: "active" }); renderSubs(); renderStats(); toast("Subscription approved.", "success"); }
      if (sc) { DB.updateSubscription(sc.dataset.scancel, { status: "cancelled" }); renderSubs(); renderStats(); }
    });

    document.getElementById("main").addEventListener("change", (e) => {
      const sel = e.target.closest("[data-ostatus]");
      if (!sel) return;
      DB.updateOrder(sel.dataset.ostatus, { status: sel.value });
      const o = DB.orderById(sel.dataset.ostatus);
      DB.notify(o.userId, "Order update", `Order ${o.code} is now ${o.status}.`, "order");
      renderOrders();
      drawCharts();
      toast("Order status updated.", "success");
    });

    document.getElementById("bc-form").addEventListener("submit", (e) => {
      e.preventDefault();
      DB.notify("*", document.getElementById("bc-title").value.trim(), document.getElementById("bc-msg").value.trim(), document.getElementById("bc-type").value);
      e.target.reset();
      toast("Broadcast sent to all users.", "success");
    });

    const c = DB.content();
    document.getElementById("ct-title").value = c.banner.title;
    document.getElementById("ct-eyebrow").value = c.banner.eyebrow;
    document.getElementById("ct-sub").value = c.banner.subtitle;
    document.getElementById("ct-price").value = c.subscriptionPrice;
    document.getElementById("ct-email").value = c.contact.email;
    document.getElementById("ct-phone").value = c.contact.phone;
    document.getElementById("ct-addr").value = c.contact.address;
    document.getElementById("ct-featured").value = (c.featured || []).join(", ");
    document.getElementById("ct-faq").value = c.faqs.map((f) => `${f.q} | ${f.a}`).join("\n");

    document.getElementById("content-form").addEventListener("submit", (e) => {
      e.preventDefault();
      DB.saveContent({
        banner: { title: document.getElementById("ct-title").value, eyebrow: document.getElementById("ct-eyebrow").value, subtitle: document.getElementById("ct-sub").value },
        subscriptionPrice: Number(document.getElementById("ct-price").value),
        contact: { ...c.contact, email: document.getElementById("ct-email").value, phone: document.getElementById("ct-phone").value, address: document.getElementById("ct-addr").value },
        featured: document.getElementById("ct-featured").value.split(",").map((x) => x.trim()).filter(Boolean),
        faqs: document.getElementById("ct-faq").value.split("\n").filter(Boolean).map((l) => { const [q, a] = l.split("|"); return { q: (q || "").trim(), a: (a || "").trim() }; }),
      });
      toast("Website content saved.", "success");
    });

    renderAll();
  });
})();
