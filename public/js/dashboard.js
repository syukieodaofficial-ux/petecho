/* Petecho — customer dashboard overview */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", () => {
    const { PESO, esc, fmtDateTime, sidebar, toast } = PE;
    const s = PE.requireAuth("customer");
    if (!s) return;

    const root = document.getElementById("app-shell");
    const pets = DB.pets(s.id);
    const orders = DB.userOrders(s.id).slice(0, 4);
    const sub = DB.subscription(s.id);
    const notifs = DB.notifications(s.id).slice(0, 6);
    const avgBattery = pets.length ? Math.round(pets.reduce((a, p) => a + (p.battery || 0), 0) / pets.length) : 0;
    const avgSignal = pets.length ? Math.round(pets.reduce((a, p) => a + (p.signal || 0), 0) / pets.length) : 0;
    const camerasOn = pets.filter((p) => p.cameraOnline).length;
    const gpsOn = pets.filter((p) => p.gpsOnline).length;

    const statusPill = (ok, on, off) => `<span class="pill ${ok ? "pill-success" : "pill-danger"}">${ok ? on : off}</span>`;

    root.innerHTML = `
      ${sidebar("Overview", "customer")}
      <main class="app-main" id="main">
        <div class="welcome-card" data-aos="fade-up">
          <div>
            <h2>Welcome back, ${esc(s.name.split(" ")[0])} 👋</h2>
            <p>${pets.length ? `${pets.length} pet${pets.length > 1 ? "s" : ""} connected — everything is being watched.` : "Add your first pet to start tracking."}</p>
          </div>
          <div class="row">
            <a class="btn btn-ghost btn-sm" style="background:rgba(255,255,255,.16);color:#fff;border-color:rgba(255,255,255,.3)" href="/pets.html"><i class="fa-solid fa-plus"></i> Add pet</a>
            <a class="btn btn-ghost btn-sm" style="background:#fff;color:var(--blue-600);border-color:transparent" href="/tracking.html"><i class="fa-solid fa-location-crosshairs"></i> Live tracking</a>
          </div>
        </div>

        <div class="grid grid-4 mt-3">
          ${[
            ["fa-dog", "Registered pets", pets.length],
            ["fa-satellite-dish", "GPS devices online", `${gpsOn}/${pets.length}`],
            ["fa-video", "Cameras online", `${camerasOn}/${pets.length}`],
            ["fa-box", "Orders placed", DB.userOrders(s.id).length],
          ]
            .map(
              ([i, label, value]) => `
            <div class="card card-hover" data-aos="fade-up">
              <div class="metric">
                <div class="metric-icon"><i class="fa-solid ${i}"></i></div>
                <div class="stat"><span class="stat-value">${value}</span><span class="stat-label">${label}</span></div>
              </div>
            </div>`
            )
            .join("")}
        </div>

        <div class="grid grid-2 mt-3">
          <div class="card" data-aos="fade-up">
            <div class="card-title"><i class="fa-solid fa-heart-pulse"></i> Device health</div>
            <div class="kv"><span>Average battery</span><strong>${avgBattery}%</strong></div>
            <div class="progress mt-1"><span style="width:${avgBattery}%; background:${avgBattery < 25 ? "var(--danger)" : "var(--primary)"}"></span></div>
            <div class="kv mt-2"><span>Average signal strength</span><strong>${avgSignal}%</strong></div>
            <div class="progress mt-1"><span style="width:${avgSignal}%"></span></div>
            <div class="kv mt-2"><span>GPS status</span>${statusPill(gpsOn > 0, "Connected", "Offline")}</div>
            <div class="kv"><span>Camera status</span>${statusPill(camerasOn > 0, "Streaming", "Offline")}</div>
          </div>

          <div class="card" data-aos="fade-up">
            <div class="card-title"><i class="fa-solid fa-crown"></i> Subscription</div>
            ${
              sub
                ? `<div class="kv"><span>Plan</span><strong>${esc(sub.plan)}</strong></div>
                   <div class="kv"><span>Status</span><span class="pill ${sub.status === "active" ? "pill-success" : sub.status === "pending" ? "pill-warn" : "pill-danger"}">${esc(sub.status)}</span></div>
                   <div class="kv"><span>Renews</span><strong>${PE.fmtDate(sub.expiresAt)}</strong></div>
                   <div class="kv"><span>Monthly</span><strong>${PESO(sub.price)}</strong></div>`
                : `<p>You're on the free plan. Upgrade to Petecho Premium for unlimited tracking, live camera and Lost Pet Mode.</p>`
            }
            <a class="btn btn-block mt-2" href="/subscription.html">${sub ? "Manage subscription" : "Upgrade to Premium"}</a>
          </div>
        </div>

        <div class="grid grid-2 mt-3">
          <div class="card" data-aos="fade-up">
            <div class="row-between">
              <div class="card-title" style="margin:0"><i class="fa-solid fa-paw"></i> My pets</div>
              <a class="btn btn-sm btn-soft" href="/pets.html">Manage</a>
            </div>
            <div class="grid mt-2">
              ${
                pets.length
                  ? pets
                      .map(
                        (p) => `<div class="row" style="gap:.9rem;align-items:center">
                  ${p.photo ? `<img class="pet-avatar" src="${p.photo}" alt="${esc(p.name)}">` : `<div class="pet-avatar" style="display:grid;place-items:center;color:var(--primary-strong)"><i class="fa-solid fa-paw"></i></div>`}
                  <div style="flex:1">
                    <strong>${esc(p.name)}</strong>
                    <div class="small muted">${esc(p.breed)} · Collar ${esc(p.collarId || "not paired")}</div>
                  </div>
                  <span class="pill ${p.battery < 25 ? "pill-danger" : "pill-success"}"><i class="fa-solid fa-battery-half"></i> ${p.battery}%</span>
                </div>`
                      )
                      .join("")
                  : `<div class="empty"><i class="fa-solid fa-dog"></i>No pets yet. <a href="/pets.html">Add your first pet</a>.</div>`
              }
            </div>
          </div>

          <div class="card" data-aos="fade-up">
            <div class="row-between">
              <div class="card-title" style="margin:0"><i class="fa-solid fa-box"></i> Recent orders</div>
              <a class="btn btn-sm btn-soft" href="/orders.html">View all</a>
            </div>
            <div class="grid mt-2">
              ${
                orders.length
                  ? orders
                      .map(
                        (o) => `<div class="kv"><span>${esc(o.code)} · ${PE.fmtDate(o.createdAt)}</span>
                  <span><strong>${PESO(o.total)}</strong> <span class="pill">${esc(o.status)}</span></span></div>`
                      )
                      .join("")
                  : `<div class="empty"><i class="fa-solid fa-box-open"></i>No orders yet. <a href="/shop.html">Visit the shop</a>.</div>`
              }
            </div>
          </div>
        </div>

        <div class="card mt-3" id="notifications" data-aos="fade-up">
          <div class="row-between">
            <div class="card-title" style="margin:0"><i class="fa-regular fa-bell"></i> Notifications</div>
            <div class="row">
              <button class="btn btn-sm btn-ghost" id="mark-all">Mark all read</button>
              <button class="btn btn-sm btn-ghost" id="clear-all">Clear all</button>
            </div>
          </div>
          <div class="grid mt-2" id="notif-list"></div>
        </div>
      </main>`;

    function renderNotifs() {
      const list = document.getElementById("notif-list");
      const items = DB.notifications(s.id);
      const icons = { battery: "fa-battery-quarter", geofence: "fa-map-location-dot", subscription: "fa-crown", lost: "fa-triangle-exclamation", gps: "fa-satellite-dish", order: "fa-box", system: "fa-circle-info", announcement: "fa-bullhorn" };
      list.innerHTML = items.length
        ? items
            .map(
              (x) => `<div class="notif ${x.read ? "" : "unread"}">
        <div class="notif-icon"><i class="fa-solid ${icons[x.type] || icons.system}"></i></div>
        <div class="notif-body">
          <strong>${esc(x.title)}</strong>
          <p>${esc(x.message)}</p>
          <span class="small muted">${fmtDateTime(x.createdAt)}</span>
        </div>
        <div class="row">
          ${x.read ? "" : `<button class="btn btn-sm btn-ghost" data-read="${x.id}">Mark read</button>`}
          <button class="icon-btn" data-del="${x.id}" aria-label="Delete notification"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>`
            )
            .join("")
        : `<div class="empty"><i class="fa-regular fa-bell"></i>You're all caught up.</div>`;
    }
    renderNotifs();

    document.getElementById("notif-list").addEventListener("click", (e) => {
      const r = e.target.closest("[data-read]");
      const d = e.target.closest("[data-del]");
      if (r) DB.markRead(r.dataset.read);
      if (d) DB.deleteNotification(d.dataset.del);
      if (r || d) {
        renderNotifs();
        PE.buildNav();
      }
    });
    document.getElementById("mark-all").addEventListener("click", () => {
      DB.markAllRead(s.id);
      renderNotifs();
      PE.buildNav();
      toast("All notifications marked as read.", "success");
    });
    document.getElementById("clear-all").addEventListener("click", () => {
      PE.confirmDialog("Clear all notifications?", () => {
        DB.clearNotifications(s.id);
        renderNotifs();
        PE.buildNav();
      });
    });
  });
})();
