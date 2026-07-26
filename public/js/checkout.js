/* Petecho — 4-step checkout with map delivery pin */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", () => {
    const mount = document.getElementById("checkout-page");
    if (!mount) return;
    const { PESO, esc, toast } = PE;
    const s = PE.requireAuth();
    if (!s) return;
    const SHIPPING = 120;

    let step = 1;
    let map = null,
      pin = null;
    const draft = {
      address: { name: s.name, email: s.email, mobile: "", house: "", street: "", barangay: "", city: "", province: "", zip: "", notes: "", lat: 14.5995, lng: 120.9842 },
      payment: "Cash on Delivery",
    };

    const items = () => DB.cart(s.id);
    if (!items().length) {
      mount.innerHTML = `<div class="empty"><i class="fa-solid fa-bag-shopping"></i>Your cart is empty. <a href="/shop.html">Shop now</a>.</div>`;
      return;
    }

    const steps = ["Delivery information", "Delivery location", "Payment method", "Review & place order"];

    function summary() {
      const sub = items().reduce((a, c) => a + c.price * c.qty, 0);
      return { sub, shipping: SHIPPING, total: sub + SHIPPING };
    }

    function stepBar() {
      return `<div class="steps">${steps
        .map(
          (label, i) => `<div class="step ${step === i + 1 ? "active" : step > i + 1 ? "done" : ""}">
            <span class="num">${step > i + 1 ? "✓" : i + 1}</span> ${label}</div>`
        )
        .join("")}</div>`;
    }

    function body() {
      const a = draft.address;
      if (step === 1)
        return `<form id="step1" class="card">
          <div class="card-title"><i class="fa-solid fa-truck"></i> Delivery information</div>
          <div class="grid grid-2">
            <div class="field"><label for="c-name">Full name</label><input id="c-name" required value="${esc(a.name)}"></div>
            <div class="field"><label for="c-mobile">Mobile number</label><input id="c-mobile" required value="${esc(a.mobile)}" placeholder="+63 9XX XXX XXXX"></div>
            <div class="field"><label for="c-email">Email</label><input id="c-email" type="email" required value="${esc(a.email)}"></div>
            <div class="field"><label for="c-house">House / unit number</label><input id="c-house" required value="${esc(a.house)}"></div>
            <div class="field"><label for="c-street">Street</label><input id="c-street" required value="${esc(a.street)}"></div>
            <div class="field"><label for="c-brgy">Barangay</label><input id="c-brgy" required value="${esc(a.barangay)}"></div>
            <div class="field"><label for="c-city">City</label><input id="c-city" required value="${esc(a.city)}"></div>
            <div class="field"><label for="c-prov">Province</label><input id="c-prov" required value="${esc(a.province)}"></div>
            <div class="field"><label for="c-zip">ZIP code</label><input id="c-zip" required value="${esc(a.zip)}"></div>
          </div>
          <div class="field"><label for="c-notes">Delivery notes</label><textarea id="c-notes" rows="2">${esc(a.notes)}</textarea></div>
          <div class="row" style="justify-content:flex-end"><button class="btn" type="submit">Continue <i class="fa-solid fa-arrow-right"></i></button></div>
        </form>`;

      if (step === 2)
        return `<div class="card">
          <div class="card-title"><i class="fa-solid fa-map-location-dot"></i> Pin your delivery location</div>
          <p class="small">Click the map or drag the marker to the exact drop-off point.</p>
          <div id="map" class="map-box map-sm" role="application" aria-label="Delivery location map"></div>
          <div class="grid grid-2 mt-2">
            <div class="kv"><span>Latitude</span><strong id="lat-out">${a.lat.toFixed(5)}</strong></div>
            <div class="kv"><span>Longitude</span><strong id="lng-out">${a.lng.toFixed(5)}</strong></div>
          </div>
          <div class="kv"><span>Selected address</span><strong>${esc([a.house, a.street, a.barangay, a.city, a.province, a.zip].filter(Boolean).join(", "))}</strong></div>
          <div class="row mt-2" style="justify-content:space-between">
            <button class="btn btn-ghost" data-back>Back</button>
            <button class="btn" data-next>Continue <i class="fa-solid fa-arrow-right"></i></button>
          </div>
        </div>`;

      if (step === 3) {
        const methods = [
          ["Cash on Delivery", "fa-money-bill-wave", "Pay the courier when your Petecho order arrives."],
          ["GCash", "fa-mobile-screen", "Demo redirect to GCash wallet payment."],
          ["Maya", "fa-wallet", "Demo redirect to Maya wallet payment."],
          ["Credit/Debit Card", "fa-credit-card", "Visa, Mastercard and JCB accepted (demo)."],
        ];
        return `<div class="card">
          <div class="card-title"><i class="fa-solid fa-credit-card"></i> Payment method</div>
          <div class="grid">
            ${methods
              .map(
                ([name, icon, desc]) => `<label class="pay-option ${draft.payment === name ? "selected" : ""}">
              <input type="radio" name="pay" value="${name}" ${draft.payment === name ? "checked" : ""}>
              <i class="fa-solid ${icon}" style="font-size:1.3rem;color:var(--primary)"></i>
              <span><strong>${name}</strong><br><span class="small muted">${desc}</span></span></label>`
              )
              .join("")}
          </div>
          <div class="row mt-2" style="justify-content:space-between">
            <button class="btn btn-ghost" data-back>Back</button>
            <button class="btn" data-next>Review order <i class="fa-solid fa-arrow-right"></i></button>
          </div>
        </div>`;
      }

      const t = summary();
      return `<div class="card">
        <div class="card-title"><i class="fa-solid fa-clipboard-check"></i> Review your order</div>
        ${items()
          .map((c) => `<div class="summary-row"><span>${esc(c.name)} × ${c.qty}</span><span>${PESO(c.price * c.qty)}</span></div>`)
          .join("")}
        <div class="summary-row"><span>Shipping</span><span>${PESO(t.shipping)}</span></div>
        <div class="summary-row summary-total"><span>Total</span><span>${PESO(t.total)}</span></div>
        <div class="grid grid-2 mt-3">
          <div><h4 class="small muted">Deliver to</h4>
            <p class="small">${esc(draft.address.name)}<br>${esc(draft.address.mobile)}<br>
            ${esc([draft.address.house, draft.address.street, draft.address.barangay, draft.address.city, draft.address.province, draft.address.zip].filter(Boolean).join(", "))}<br>
            <span class="muted">Pin: ${draft.address.lat.toFixed(5)}, ${draft.address.lng.toFixed(5)}</span></p></div>
          <div><h4 class="small muted">Payment</h4><p class="small">${esc(draft.payment)}</p></div>
        </div>
        <div class="row mt-2" style="justify-content:space-between">
          <button class="btn btn-ghost" data-back>Back</button>
          <button class="btn" id="place-order"><i class="fa-solid fa-bag-shopping"></i> Place Order</button>
        </div>
      </div>`;
    }

    function render() {
      const t = summary();
      mount.innerHTML = `${stepBar()}
        <div class="cart-layout">
          <div>${body()}</div>
          <div class="card sticky">
            <div class="card-title"><i class="fa-solid fa-receipt"></i> Summary</div>
            ${items().map((c) => `<div class="summary-row"><span>${esc(c.name)} × ${c.qty}</span><span>${PESO(c.price * c.qty)}</span></div>`).join("")}
            <div class="summary-row"><span>Shipping</span><span>${PESO(t.shipping)}</span></div>
            <div class="summary-row summary-total"><span>Total</span><span>${PESO(t.total)}</span></div>
          </div>
        </div>`;
      if (step === 2) initMap();
    }

    function initMap() {
      map = L.map("map").setView([draft.address.lat, draft.address.lng], 15);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "&copy; OpenStreetMap" }).addTo(map);
      pin = L.marker([draft.address.lat, draft.address.lng], { draggable: true }).addTo(map);
      const set = (ll) => {
        draft.address.lat = ll.lat;
        draft.address.lng = ll.lng;
        document.getElementById("lat-out").textContent = ll.lat.toFixed(5);
        document.getElementById("lng-out").textContent = ll.lng.toFixed(5);
      };
      pin.on("dragend", (e) => set(e.target.getLatLng()));
      map.on("click", (e) => {
        pin.setLatLng(e.latlng);
        set(e.latlng);
      });
      setTimeout(() => map.invalidateSize(), 200);
    }

    mount.addEventListener("submit", (e) => {
      if (e.target.id !== "step1") return;
      e.preventDefault();
      const g = (id) => document.getElementById(id).value.trim();
      Object.assign(draft.address, {
        name: g("c-name"), mobile: g("c-mobile"), email: g("c-email"), house: g("c-house"),
        street: g("c-street"), barangay: g("c-brgy"), city: g("c-city"), province: g("c-prov"),
        zip: g("c-zip"), notes: g("c-notes"),
      });
      step = 2;
      render();
    });

    mount.addEventListener("change", (e) => {
      if (e.target.name === "pay") {
        draft.payment = e.target.value;
        render();
      }
    });

    mount.addEventListener("click", (e) => {
      if (e.target.closest("[data-back]")) {
        step = Math.max(1, step - 1);
        return render();
      }
      if (e.target.closest("[data-next]")) {
        step = Math.min(4, step + 1);
        return render();
      }
      if (e.target.closest("#place-order")) placeOrder(e.target.closest("#place-order"));
    });

    function placeOrder(btn) {
      const t = summary();
      const lines = items();
      const short = lines.find((c) => {
        const p = DB.productById(c.id);
        return !p || p.stock < c.qty;
      });
      if (short) return toast(`${short.name} no longer has enough stock.`, "error");

      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Placing order…';
      const code = "PE-" + Date.now().toString().slice(-6);
      const order = {
        id: DB.uid("ord"), code, userId: s.id, userName: s.name, userEmail: s.email,
        items: lines, subtotal: t.sub, shipping: t.shipping, total: t.total,
        status: "Pending", payment: draft.payment, tracking: "", address: { ...draft.address },
        createdAt: Date.now(),
      };
      DB.addOrder(order);
      DB.addAddress({ id: DB.uid("adr"), userId: s.id, ...draft.address });
      DB.saveCart(s.id, []);
      DB.notify(s.id, "Order placed", `Order ${code} is pending confirmation. Total ${PESO(t.total)}.`, "order");
      setTimeout(() => (location.href = "/order-success.html?code=" + code), 800);
    }

    render();
  });
})();
