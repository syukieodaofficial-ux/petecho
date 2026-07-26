/* Petecho — live GPS tracking, geofencing and Lost Pet Mode (simulated) */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", () => {
    const { esc, sidebar, toast, modal, confirmDialog, fmtDateTime } = PE;
    const s = PE.requireAuth("customer");
    if (!s) return;

    const pets = DB.pets(s.id);
    const root = document.getElementById("app-shell");
    const params = new URLSearchParams(location.search);
    let current = DB.petById(params.get("pet")) || pets[0] || null;

    root.innerHTML = `
      ${sidebar("Live Tracking", "customer")}
      <main class="app-main" id="main">
        <div class="row-between">
          <div>
            <h1 style="font-size:1.9rem;margin:0">Live GPS Tracking</h1>
            <p class="muted" style="margin:0">Real-time location, route history, safe zones and Lost Pet Mode.</p>
          </div>
          <div class="row">
            <select id="pet-select" style="min-width:190px" aria-label="Select pet">
              ${pets.map((p) => `<option value="${p.id}" ${current && p.id === current.id ? "selected" : ""}>${esc(p.name)}</option>`).join("")}
            </select>
            <button class="btn btn-ghost btn-sm" id="toggle-sim"><i class="fa-solid fa-pause"></i> Pause</button>
          </div>
        </div>

        ${pets.length ? `
        <div class="grid mt-3" style="grid-template-columns: 1.7fr 1fr" id="track-layout">
          <div class="card" style="padding:.6rem">
            <div id="map" role="application" aria-label="Live pet location map"></div>
          </div>
          <div class="grid">
            <div class="card">
              <div class="card-title"><i class="fa-solid fa-satellite-dish"></i> Live telemetry</div>
              <div class="kv"><span>Pet</span><strong id="t-name"></strong></div>
              <div class="kv"><span>Collar</span><strong id="t-collar"></strong></div>
              <div class="kv"><span>Coordinates</span><strong id="t-coords"></strong></div>
              <div class="kv"><span>Speed</span><strong id="t-speed">0.0 km/h</strong></div>
              <div class="kv"><span>Distance today</span><strong id="t-dist">0.00 km</strong></div>
              <div class="kv"><span>Battery</span><strong id="t-batt"></strong></div>
              <div class="kv"><span>Signal</span><strong id="t-signal"></strong></div>
              <div class="kv"><span>Last update</span><strong id="t-time"></strong></div>
            </div>

            <div class="card">
              <div class="row-between">
                <div class="card-title" style="margin:0"><i class="fa-solid fa-draw-polygon"></i> Safe zones</div>
                <button class="btn btn-sm btn-soft" id="add-zone"><i class="fa-solid fa-plus"></i> Add</button>
              </div>
              <div class="grid mt-2" id="zone-list"></div>
              <p class="small muted mt-1">Tip: click the map while adding to pin a zone centre.</p>
            </div>

            <div class="card" id="lost-card">
              <div class="card-title"><i class="fa-solid fa-triangle-exclamation"></i> Lost Pet Mode</div>
              <p class="small" id="lost-copy"></p>
              <div class="kv"><span>Last known location</span><strong id="lost-loc">—</strong></div>
              <div class="field mt-1"><label for="emg">Emergency contact</label>
                <input id="emg" value="${esc(localStorage.getItem("pe_emergency") || "+63 917 555 0123")}"></div>
              <div class="row">
                <button class="btn btn-danger btn-sm" id="lost-toggle">Activate Lost Mode</button>
                <button class="btn btn-ghost btn-sm" id="share-link"><i class="fa-solid fa-share-nodes"></i> Share tracking link</button>
              </div>
            </div>

            <div class="card">
              <div class="card-title"><i class="fa-solid fa-clock-rotate-left"></i> Route history</div>
              <ul class="timeline" id="history"></ul>
            </div>
          </div>
        </div>` : `<div class="empty mt-3"><i class="fa-solid fa-dog"></i>Add a pet with a paired collar to start tracking. <a href="/pets.html">Add a pet</a></div>`}
      </main>`;

    if (!pets.length) return;

    /* ---- map ---- */
    const map = L.map("map", { zoomControl: true }).setView([current.lat, current.lng], 16);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: "&copy; OpenStreetMap contributors",
    }).addTo(map);

    const petIcon = L.divIcon({
      className: "",
      html: `<div style="width:38px;height:38px;border-radius:50%;background:#1a6cff;color:#fff;display:grid;place-items:center;box-shadow:0 6px 18px rgba(26,108,255,.5);border:3px solid #fff"><i class="fa-solid fa-paw"></i></div>`,
      iconSize: [38, 38],
      iconAnchor: [19, 19],
    });

    let marker = L.marker([current.lat, current.lng], { icon: petIcon }).addTo(map);
    let trail = L.polyline([[current.lat, current.lng]], { color: "#1a6cff", weight: 4, opacity: .7 }).addTo(map);
    let zoneLayers = [];
    let history = [];
    let distance = 0;
    let running = true;
    let pickMode = null;

    function drawZones() {
      zoneLayers.forEach((l) => map.removeLayer(l));
      zoneLayers = DB.userGeofences(s.id)
        .filter((g) => g.petId === current.id)
        .map((g) =>
          L.circle([g.lat, g.lng], { radius: g.radius, color: "#12a150", fillColor: "#12a150", fillOpacity: 0.12 })
            .addTo(map)
            .bindTooltip(g.name)
        );
      renderZoneList();
    }

    function renderZoneList() {
      const zones = DB.userGeofences(s.id).filter((g) => g.petId === current.id);
      document.getElementById("zone-list").innerHTML = zones.length
        ? zones
            .map(
              (g) => `<div class="kv"><span><i class="fa-solid fa-location-dot"></i> ${esc(g.name)} · ${g.radius}m</span>
        <span><button class="btn btn-sm btn-ghost" data-zedit="${g.id}">Edit</button>
        <button class="icon-btn" data-zdel="${g.id}" aria-label="Delete zone"><i class="fa-solid fa-trash"></i></button></span></div>`
            )
            .join("")
        : `<p class="small muted" style="margin:0">No safe zones yet.</p>`;
    }

    function inAnyZone(lat, lng) {
      return DB.userGeofences(s.id)
        .filter((g) => g.petId === current.id)
        .some((g) => map.distance([lat, lng], [g.lat, g.lng]) <= g.radius);
    }

    let wasInside = inAnyZone(current.lat, current.lng);

    function pushHistory(text, done) {
      history.unshift({ text, ts: Date.now(), done });
      history = history.slice(0, 8);
      document.getElementById("history").innerHTML = history
        .map((h) => `<li class="${h.done ? "done" : ""}"><strong class="small">${esc(h.text)}</strong><br><span class="small muted">${fmtDateTime(h.ts)}</span></li>`)
        .join("");
    }

    function renderTelemetry(speed) {
      const p = DB.petById(current.id);
      document.getElementById("t-name").textContent = p.name;
      document.getElementById("t-collar").textContent = p.collarId || "Not paired";
      document.getElementById("t-coords").textContent = p.lat.toFixed(5) + ", " + p.lng.toFixed(5);
      document.getElementById("t-speed").textContent = speed.toFixed(1) + " km/h";
      document.getElementById("t-dist").textContent = distance.toFixed(2) + " km";
      document.getElementById("t-batt").textContent = p.battery + "%";
      document.getElementById("t-signal").textContent = p.signal + "%";
      document.getElementById("t-time").textContent = fmtDateTime(Date.now());
      document.getElementById("lost-loc").textContent = p.lat.toFixed(4) + ", " + p.lng.toFixed(4);
      const btn = document.getElementById("lost-toggle");
      btn.textContent = p.lostMode ? "Deactivate Lost Mode" : "Activate Lost Mode";
      btn.className = "btn btn-sm " + (p.lostMode ? "btn-success" : "btn-danger");
      document.getElementById("lost-copy").textContent = p.lostMode
        ? "Lost Mode is ON — tracking updates every few seconds and alerts are broadcast to the Petecho community."
        : "Turn on Lost Mode to broadcast your pet's live location and emergency contact.";
    }

    function tick() {
      if (!running) return;
      const p = DB.petById(current.id);
      const step = p.lostMode ? 0.0009 : 0.00045;
      const lat = p.lat + (Math.random() - 0.5) * step;
      const lng = p.lng + (Math.random() - 0.5) * step;
      const moved = map.distance([p.lat, p.lng], [lat, lng]) / 1000;
      distance += moved;
      const speed = moved * 3600 / 4; // 4s interval

      DB.updatePet(p.id, { lat, lng });
      marker.setLatLng([lat, lng]);
      trail.addLatLng([lat, lng]);
      renderTelemetry(speed);

      const inside = inAnyZone(lat, lng);
      if (inside !== wasInside) {
        const zoneName = (DB.userGeofences(s.id).find((g) => g.petId === current.id) || {}).name || "safe zone";
        const msg = `${p.name} ${inside ? "entered" : "left"} “${zoneName}”.`;
        DB.notify(s.id, "Geofence alert", msg, "geofence", inside ? "info" : "warn");
        toast(msg, inside ? "success" : "warn");
        pushHistory(msg, inside);
        wasInside = inside;
        PE.buildNav();
      } else if (Math.random() > 0.7) {
        pushHistory(`Position update · ${speed.toFixed(1)} km/h`, true);
      }
    }

    function loadPet(pet) {
      current = pet;
      distance = 0;
      history = [];
      trail.setLatLngs([[pet.lat, pet.lng]]);
      marker.setLatLng([pet.lat, pet.lng]);
      map.setView([pet.lat, pet.lng], 16);
      wasInside = inAnyZone(pet.lat, pet.lng);
      drawZones();
      renderTelemetry(0);
      pushHistory("Tracking session started", true);
    }
    loadPet(current);
    const timer = setInterval(tick, 4000);
    window.addEventListener("beforeunload", () => clearInterval(timer));

    /* ---- interactions ---- */
    document.getElementById("pet-select").addEventListener("change", (e) => loadPet(DB.petById(e.target.value)));
    document.getElementById("toggle-sim").addEventListener("click", (e) => {
      running = !running;
      e.currentTarget.innerHTML = running ? '<i class="fa-solid fa-pause"></i> Pause' : '<i class="fa-solid fa-play"></i> Resume';
    });

    function zoneModal(zone) {
      const z = zone || { name: "", radius: 150, lat: current.lat, lng: current.lng };
      const m = modal(zone ? "Edit safe zone" : "Create safe zone", `
        <form id="zone-form">
          <div class="field"><label for="z-name">Zone name</label><input id="z-name" required value="${esc(z.name)}"></div>
          <div class="grid grid-2">
            <div class="field"><label for="z-lat">Latitude</label><input id="z-lat" type="number" step="0.00001" required value="${z.lat}"></div>
            <div class="field"><label for="z-lng">Longitude</label><input id="z-lng" type="number" step="0.00001" required value="${z.lng}"></div>
          </div>
          <div class="field"><label for="z-radius">Radius (metres): <span id="z-radius-val">${z.radius}</span></label>
            <input id="z-radius" type="range" min="50" max="600" step="10" value="${z.radius}"></div>
          <div class="row" style="justify-content:flex-end">
            <button type="button" class="btn btn-ghost" data-close>Cancel</button>
            <button class="btn" type="submit">${zone ? "Save zone" : "Create zone"}</button>
          </div>
        </form>`);
      const r = m.el.querySelector("#z-radius");
      r.addEventListener("input", () => (m.el.querySelector("#z-radius-val").textContent = r.value));
      m.el.querySelector("#zone-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const data = {
          name: m.el.querySelector("#z-name").value.trim(),
          lat: Number(m.el.querySelector("#z-lat").value),
          lng: Number(m.el.querySelector("#z-lng").value),
          radius: Number(r.value),
        };
        if (zone) DB.updateGeofence(zone.id, data);
        else DB.addGeofence({ id: DB.uid("gf"), userId: s.id, petId: current.id, ...data });
        m.close();
        drawZones();
        toast("Safe zone saved.", "success");
      });
    }

    document.getElementById("add-zone").addEventListener("click", () => zoneModal(null));
    document.getElementById("zone-list").addEventListener("click", (e) => {
      const ed = e.target.closest("[data-zedit]");
      const dl = e.target.closest("[data-zdel]");
      if (ed) zoneModal(DB.geofences().find((g) => g.id === ed.dataset.zedit));
      if (dl)
        confirmDialog("Delete this safe zone?", () => {
          DB.deleteGeofence(dl.dataset.zdel);
          drawZones();
        });
    });

    map.on("click", (e) => {
      const open = document.querySelector("#zone-form");
      if (!open) return;
      open.querySelector("#z-lat").value = e.latlng.lat.toFixed(5);
      open.querySelector("#z-lng").value = e.latlng.lng.toFixed(5);
      toast("Zone centre pinned from the map.", "info");
    });

    document.getElementById("lost-toggle").addEventListener("click", () => {
      const p = DB.petById(current.id);
      const on = !p.lostMode;
      DB.updatePet(p.id, { lostMode: on });
      localStorage.setItem("pe_emergency", document.getElementById("emg").value);
      DB.notify(s.id, on ? "Lost Pet Mode activated" : "Lost Pet Mode deactivated",
        `${p.name}'s live location is ${on ? "now being broadcast" : "no longer broadcast"}.`, "lost", on ? "warn" : "info");
      renderTelemetry(0);
      PE.buildNav();
      toast(on ? "Lost Mode activated." : "Lost Mode deactivated.", on ? "warn" : "success");
    });

    document.getElementById("share-link").addEventListener("click", () => {
      const p = DB.petById(current.id);
      const link = `${location.origin}/tracking.html?share=${p.id}&t=${Date.now().toString(36)}`;
      modal("Share tracking link (demo)", `
        <p>Anyone with this demo link can view ${esc(p.name)}'s last known location for 24 hours.</p>
        <div class="field"><input id="share-input" readonly value="${esc(link)}"></div>
        <button class="btn btn-block" id="copy-link"><i class="fa-solid fa-copy"></i> Copy link</button>`, {
        onOpen(el) {
          el.querySelector("#copy-link").addEventListener("click", () => {
            const i = el.querySelector("#share-input");
            i.select();
            navigator.clipboard && navigator.clipboard.writeText(i.value);
            toast("Tracking link copied.", "success");
          });
        },
      });
    });

    const media = matchMedia("(max-width: 1000px)");
    const applyLayout = () => (document.getElementById("track-layout").style.gridTemplateColumns = media.matches ? "1fr" : "1.7fr 1fr");
    applyLayout();
    media.addEventListener("change", applyLayout);
  });
})();
