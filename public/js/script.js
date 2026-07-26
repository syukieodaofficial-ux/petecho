/* ==========================================================================
   Petecho — shared UI shell: theme, navigation, guards, toasts, modals
   ========================================================================== */
(function (global) {
  "use strict";

  const PESO = (n) => "₱" + Number(n || 0).toLocaleString("en-PH", { maximumFractionDigits: 2 });
  const esc = (s) =>
    String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const fmtDate = (ts) => new Date(ts).toLocaleDateString("en-PH", { year: "numeric", month: "short", day: "numeric" });
  const fmtDateTime = (ts) =>
    new Date(ts).toLocaleString("en-PH", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

  /* ---------------- theme ---------------- */
  const Theme = {
    get() {
      return localStorage.getItem(DB.KEYS.theme) || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    },
    apply(t) {
      document.documentElement.setAttribute("data-theme", t);
      localStorage.setItem(DB.KEYS.theme, t);
      $$("[data-theme-toggle] i").forEach((i) => (i.className = t === "dark" ? "fa-solid fa-sun" : "fa-solid fa-moon"));
      document.dispatchEvent(new CustomEvent("pe:theme", { detail: t }));
    },
    toggle() {
      this.apply(this.get() === "dark" ? "light" : "dark");
    },
  };
  Theme.apply(Theme.get());

  /* ---------------- toasts ---------------- */
  function toast(message, type) {
    let stack = $(".toast-stack");
    if (!stack) {
      stack = document.createElement("div");
      stack.className = "toast-stack";
      stack.setAttribute("role", "status");
      stack.setAttribute("aria-live", "polite");
      document.body.appendChild(stack);
    }
    const icons = { success: "fa-circle-check", error: "fa-circle-exclamation", warn: "fa-triangle-exclamation", info: "fa-circle-info" };
    const el = document.createElement("div");
    el.className = "toast " + (type || "info");
    el.innerHTML = `<i class="fa-solid ${icons[type] || icons.info}"></i><div>${esc(message)}</div>`;
    stack.appendChild(el);
    setTimeout(() => {
      el.style.opacity = "0";
      el.style.transform = "translateY(8px)";
      setTimeout(() => el.remove(), 300);
    }, 3200);
  }

  /* ---------------- modal ---------------- */
  function modal(title, bodyHTML, opts) {
    opts = opts || {};
    const back = document.createElement("div");
    back.className = "modal-backdrop";
    back.innerHTML = `
      <div class="modal" role="dialog" aria-modal="true" aria-label="${esc(title)}">
        <div class="modal-head">
          <h3 style="margin:0">${esc(title)}</h3>
          <button class="icon-btn" data-close aria-label="Close dialog"><i class="fa-solid fa-xmark"></i></button>
        </div>
        <div class="modal-body">${bodyHTML}</div>
      </div>`;
    document.body.appendChild(back);
    const close = () => back.remove();
    back.addEventListener("click", (e) => {
      if (e.target === back || e.target.closest("[data-close]")) close();
    });
    document.addEventListener("keydown", function onEsc(e) {
      if (e.key === "Escape") {
        close();
        document.removeEventListener("keydown", onEsc);
      }
    });
    const focusable = back.querySelector("input, select, textarea, button:not([data-close])");
    if (focusable) setTimeout(() => focusable.focus(), 60);
    if (opts.onOpen) opts.onOpen(back, close);
    return { el: back, close };
  }

  function confirmDialog(message, onYes, opts) {
    opts = opts || {};
    const m = modal(opts.title || "Please confirm", `
      <p>${esc(message)}</p>
      <div class="row" style="justify-content:flex-end">
        <button class="btn btn-ghost" data-close>Cancel</button>
        <button class="btn ${opts.danger === false ? "" : "btn-danger"}" data-yes>${esc(opts.yes || "Confirm")}</button>
      </div>`);
    m.el.querySelector("[data-yes]").addEventListener("click", () => {
      m.close();
      onYes();
    });
  }

  /* ---------------- navigation ---------------- */
  const PUBLIC_LINKS = [
    ["/index.html", "Home"],
    ["/features.html", "Features"],
    ["/shop.html", "Shop"],
    ["/pricing.html", "Pricing"],
    ["/about.html", "About"],
    ["/faq.html", "FAQs"],
    ["/contact.html", "Contact"],
  ];

  function buildNav() {
    const mount = $("#site-nav");
    if (!mount) return;
    const s = DB.session();
    const path = location.pathname.replace(/\/$/, "/index.html");
    const links = PUBLIC_LINKS.map(
      ([href, label]) => `<a href="${href}" class="${path === href ? "active" : ""}">${label}</a>`
    ).join("");

    const cartCount = s && s.role === "customer" ? DB.cart(s.id).reduce((a, c) => a + c.qty, 0) : 0;
    const unread = s ? DB.unreadCount(s.id) : 0;

    const authArea = s
      ? `<a class="btn btn-sm" href="${s.role === "admin" ? "/admin-dashboard.html" : "/user-dashboard.html"}">
           <i class="fa-solid fa-gauge"></i> ${s.role === "admin" ? "Admin" : "Dashboard"}
         </a>
         <button class="icon-btn" data-logout aria-label="Log out" title="Log out"><i class="fa-solid fa-right-from-bracket"></i></button>`
      : `<a class="btn btn-ghost btn-sm" href="/login.html">Sign in</a>
         <a class="btn btn-sm" href="/signup.html">Get started</a>`;

    mount.className = "nav";
    mount.innerHTML = `
      <div class="container nav-inner">
        <a class="brand" href="/index.html">
          <span class="brand-mark"><i class="fa-solid fa-paw"></i></span> Petecho
        </a>
        <nav class="nav-links" id="nav-links" aria-label="Main navigation">
          ${links}
          <div class="nav-actions">
            <a class="icon-btn" href="/wishlist.html" aria-label="Wishlist"><i class="fa-regular fa-heart"></i></a>
            <a class="icon-btn" href="/cart.html" aria-label="Shopping cart">
              <i class="fa-solid fa-bag-shopping"></i>${cartCount ? `<span class="badge-count">${cartCount}</span>` : ""}
            </a>
            ${s ? `<a class="icon-btn" href="${s.role === "admin" ? "/admin-dashboard.html#notifications" : "/user-dashboard.html#notifications"}" aria-label="Notifications">
              <i class="fa-regular fa-bell"></i>${unread ? `<span class="badge-count">${unread}</span>` : ""}</a>` : ""}
            <button class="icon-btn" data-theme-toggle aria-label="Toggle dark mode"><i class="fa-solid fa-moon"></i></button>
            ${authArea}
          </div>
        </nav>
        <button class="icon-btn nav-toggle" id="nav-toggle" aria-label="Open menu" aria-expanded="false">
          <i class="fa-solid fa-bars"></i>
        </button>
      </div>`;

    $("#nav-toggle").addEventListener("click", (e) => {
      const links = $("#nav-links");
      const open = links.classList.toggle("open");
      e.currentTarget.setAttribute("aria-expanded", String(open));
    });
    Theme.apply(Theme.get());
  }

  function buildFooter() {
    const mount = $("#site-footer");
    if (!mount) return;
    const c = DB.content();
    mount.className = "footer";
    mount.innerHTML = `
      <div class="container">
        <div class="footer-grid">
          <div>
            <a class="brand" href="/index.html"><span class="brand-mark"><i class="fa-solid fa-paw"></i></span> Petecho</a>
            <p class="small mt-1">IoT smart pet safety — GPS tracking, live camera and geofencing for the pets who mean everything.</p>
            <a class="btn btn-sm" href="${APP_LINK}" target="_blank" rel="noopener"><i class="fa-brands fa-android"></i> Download Android App</a>
          </div>
          <div>
            <h4>Product</h4>
            <ul>
              <li><a href="/features.html">Features</a></li>
              <li><a href="/shop.html">Shop</a></li>
              <li><a href="/pricing.html">Pricing</a></li>
              <li><a href="/subscription.html">Premium</a></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><a href="/about.html">About</a></li>
              <li><a href="/contact.html">Contact</a></li>
              <li><a href="/support.html">Support</a></li>
              <li><a href="/faq.html">FAQs</a></li>
            </ul>
          </div>
          <div>
            <h4>Legal</h4>
            <ul>
              <li><a href="/privacy.html">Privacy Policy</a></li>
              <li><a href="/terms.html">Terms &amp; Conditions</a></li>
            </ul>
            <h4 class="mt-2">Contact</h4>
            <ul><li>${esc(c.contact.email)}</li><li>${esc(c.contact.phone)}</li></ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>© ${new Date().getFullYear()} Petecho Technologies. All rights reserved.</span>
          <span>Made in the Philippines 🇵🇭</span>
        </div>
      </div>`;
  }

  const APP_LINK = "https://drive.google.com/file/d/1FFU5XnPKIYYAjhaxhWUH8ItvMZzAqLcz/view?usp=sharing";

  /* ---------------- guards ---------------- */
  const GUEST_MESSAGE = "Please sign in or create an account to continue.";

  function requireAuth(role) {
    const s = DB.session();
    if (!s) {
      sessionStorage.setItem("pe_redirect", location.pathname + location.search);
      sessionStorage.setItem("pe_auth_msg", GUEST_MESSAGE);
      location.replace("/login.html");
      return null;
    }
    if (role && s.role !== role) {
      if (role === "admin") {
        document.body.innerHTML = `
          <div class="access-denied">
            <div>
              <i class="fa-solid fa-lock"></i>
              <h1>Access Denied</h1>
              <p>Access Denied. Administrator permission required.</p>
              <a class="btn" href="/user-dashboard.html">Back to my dashboard</a>
            </div>
          </div>`;
      } else {
        location.replace("/admin-dashboard.html");
      }
      return null;
    }
    return s;
  }

  /** Gate an action behind login (used by cart / wishlist / subscribe). */
  function gate() {
    if (DB.isLoggedIn()) return true;
    toast(GUEST_MESSAGE, "warn");
    sessionStorage.setItem("pe_auth_msg", GUEST_MESSAGE);
    sessionStorage.setItem("pe_redirect", location.pathname);
    setTimeout(() => (location.href = "/login.html"), 900);
    return false;
  }

  function logout() {
    DB.clearSession();
    toast("You have been signed out.", "success");
    setTimeout(() => (location.href = "/index.html"), 500);
  }

  /* ---------------- misc ---------------- */
  function initLoader() {
    const l = $("#page-loader");
    if (!l) return;
    const hide = () => setTimeout(() => l.classList.add("done"), 260);
    if (document.readyState === "complete") hide();
    else window.addEventListener("load", hide);
  }

  function initAccordions() {
    $$(".accordion-btn").forEach((btn) => {
      btn.setAttribute("aria-expanded", "false");
      btn.addEventListener("click", () => {
        const panel = btn.nextElementSibling;
        const open = panel.style.maxHeight && panel.style.maxHeight !== "0px";
        panel.style.maxHeight = open ? "0px" : panel.scrollHeight + "px";
        btn.setAttribute("aria-expanded", String(!open));
        const icon = btn.querySelector("i");
        if (icon) icon.style.transform = open ? "" : "rotate(180deg)";
      });
    });
  }

  function readFileAsDataURL(file, cb) {
    if (!file) return cb("");
    if (file.size > 1.5 * 1024 * 1024) {
      toast("Please choose an image smaller than 1.5 MB.", "warn");
      return cb("");
    }
    const r = new FileReader();
    r.onload = () => cb(r.result);
    r.readAsDataURL(file);
  }

  function sidebar(active, role) {
    const customer = [
      ["/user-dashboard.html", "fa-gauge-high", "Overview"],
      ["/pets.html", "fa-dog", "My Pets"],
      ["/tracking.html", "fa-location-crosshairs", "Live Tracking"],
      ["/subscription.html", "fa-crown", "Premium"],
      ["/shop.html", "fa-store", "Shop"],
      ["/cart.html", "fa-bag-shopping", "Cart"],
      ["/wishlist.html", "fa-heart", "Wishlist"],
      ["/orders.html", "fa-box", "My Orders"],
      ["/profile.html", "fa-user", "Profile"],
    ];
    const admin = [
      ["/admin-dashboard.html", "fa-gauge-high", "Overview"],
      ["/admin-dashboard.html#users", "fa-users", "Users"],
      ["/admin-dashboard.html#pets", "fa-dog", "Pets"],
      ["/admin-dashboard.html#products", "fa-box-open", "Products"],
      ["/admin-dashboard.html#inventory", "fa-warehouse", "Inventory"],
      ["/admin-dashboard.html#orders", "fa-receipt", "Orders"],
      ["/admin-dashboard.html#subs", "fa-crown", "Subscriptions"],
      ["/admin-dashboard.html#notifications", "fa-bullhorn", "Notifications"],
      ["/admin-dashboard.html#content", "fa-pen-ruler", "Content"],
      ["/admin-dashboard.html#analytics", "fa-chart-line", "Analytics"],
    ];
    const items = role === "admin" ? admin : customer;
    return `<aside class="sidebar ${role === "admin" ? "admin" : ""}" aria-label="Dashboard navigation">
      <div class="side-title">${role === "admin" ? "Administration" : "My account"}</div>
      ${items
        .map(
          ([href, icon, label]) =>
            `<a class="side-link ${active === label ? "active" : ""}" href="${href}" data-side="${label}">
               <i class="fa-solid ${icon}"></i> <span>${label}</span></a>`
        )
        .join("")}
      <div class="side-title">Session</div>
      <a class="side-link" href="#" data-logout><i class="fa-solid fa-right-from-bracket"></i> <span>Log out</span></a>
    </aside>`;
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-theme-toggle]")) Theme.toggle();
    const out = e.target.closest("[data-logout]");
    if (out) {
      e.preventDefault();
      logout();
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    buildNav();
    buildFooter();
    initLoader();
    initAccordions();
    if (global.AOS) AOS.init({ duration: 650, easing: "ease-out-cubic", once: true, offset: 60 });
  });

  global.PE = {
    PESO, esc, $, $$, fmtDate, fmtDateTime, toast, modal, confirmDialog,
    requireAuth, gate, logout, Theme, sidebar, readFileAsDataURL, buildNav, APP_LINK, GUEST_MESSAGE,
  };
})(window);
