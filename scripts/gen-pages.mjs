/* Generates every Petecho static page from one shared shell. Run: node scripts/gen-pages.mjs */
import { writeFileSync, mkdirSync } from "node:fs";

const OUT = "public";
mkdirSync(OUT, { recursive: true });

const head = (title, desc, extraCss = [], og = {}) => `<!DOCTYPE html>
<html lang="en" data-theme="light">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${desc}">
<meta property="og:title" content="${og.title || title}">
<meta property="og:description" content="${og.desc || desc}">
<meta property="og:type" content="website">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.ico">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Poppins:wght@600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css">
<link rel="stylesheet" href="https://unpkg.com/aos@2.3.4/dist/aos.css">
<link rel="stylesheet" href="/css/style.css">
${extraCss.map((c) => `<link rel="stylesheet" href="/css/${c}">`).join("\n")}
</head>
<body>
<div id="page-loader"><div class="spinner" role="status" aria-label="Loading"></div></div>
<a class="skip-link" href="#main">Skip to main content</a>
<header id="site-nav"></header>`;

const foot = (scripts = [], leaflet = false, chart = false) => `
<footer id="site-footer"></footer>
<script src="https://unpkg.com/aos@2.3.4/dist/aos.js"></script>
${leaflet ? '<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>' : ""}
${chart ? '<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.1/dist/chart.umd.min.js"></script>' : ""}
<script src="/js/store.js"></script>
<script src="/js/script.js"></script>
${scripts.map((s) => `<script src="/js/${s}"></script>`).join("\n")}
</body>
</html>`;

const leafletCss = '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">';

const page = ({ file, title, desc, css = [], body, scripts = [], leaflet = false, chart = false }) => {
  let html = head(title, desc, css);
  if (leaflet) html = html.replace("</head>", leafletCss + "\n</head>");
  writeFileSync(`${OUT}/${file}`, html + "\n" + body + foot(scripts, leaflet, chart));
};

const APP = "https://drive.google.com/file/d/1FFU5XnPKIYYAjhaxhWUH8ItvMZzAqLcz/view?usp=sharing";

const pageHead = (crumb, title, sub) => `<section class="page-head"><div class="container" data-aos="fade-up">
  <div class="breadcrumb"><a href="/index.html">Home</a> / ${crumb}</div>
  <h1>${title}</h1><p style="max-width:64ch">${sub}</p></div></section>`;

/* ---------------- home ---------------- */
page({
  file: "index.html",
  title: "Petecho — Smart Pet Collar with GPS Tracking & Live Camera",
  desc: "Petecho is an IoT smart pet safety platform: GPS tracking, live collar camera, geofencing and Lost Pet Mode for the pets you love.",
  css: ["shop.css"],
  body: `<main id="main">
  <section class="hero"><div class="container hero-grid">
    <div data-aos="fade-right">
      <span class="eyebrow" id="home-eyebrow"><i class="fa-solid fa-bolt"></i> IoT Smart Pet Collar</span>
      <h1 id="home-title">Never lose sight of the ones who never leave your side.</h1>
      <p id="home-sub" style="font-size:1.1rem;max-width:56ch">Petecho pairs a GPS + live-camera smart collar with a beautifully simple app, so you always know where your pet is — and what they see.</p>
      <div class="row mt-2">
        <a class="btn" href="/shop.html"><i class="fa-solid fa-bag-shopping"></i> Shop the collar</a>
        <a class="btn btn-ghost" href="/features.html">Explore features</a>
      </div>
      <div class="row mt-3">
        <a class="btn btn-soft btn-sm" href="${APP}" target="_blank" rel="noopener"><i class="fa-brands fa-android"></i> Download Android App</a>
        <span class="small muted"><i class="fa-solid fa-shield-heart"></i> 1-year warranty · Nationwide delivery</span>
      </div>
    </div>
    <div class="hero-visual" data-aos="fade-left">
      <div class="collar-ring"><i class="fa-solid fa-paw"></i></div>
      <h3 class="center">Milo · Collar PE-4821</h3>
      <div class="grid grid-2 mt-2">
        <div class="glass-tile"><div class="stat-value">98%</div><div class="small">Signal strength</div></div>
        <div class="glass-tile"><div class="stat-value">78%</div><div class="small">Battery</div></div>
        <div class="glass-tile"><div class="stat-value">3 m</div><div class="small">GPS accuracy</div></div>
        <div class="glass-tile"><div class="stat-value">Live</div><div class="small">Collar camera</div></div>
      </div>
    </div>
  </div></section>

  <section class="section"><div class="container">
    <div class="center"><h2>Everything your pet needs, in one collar</h2><p>Hardware and software designed together.</p></div>
    <div class="grid grid-3 mt-3">
      ${[
        ["fa-location-crosshairs", "Live GPS tracking", "Second-by-second location with 3-metre accuracy, indoors and out."],
        ["fa-video", "Collar camera", "See what your pet sees with the built-in live camera feed."],
        ["fa-draw-polygon", "Geofencing", "Draw safe zones and get an instant alert the moment they wander."],
        ["fa-triangle-exclamation", "Lost Pet Mode", "Broadcast live location, last seen point and your emergency contact."],
        ["fa-battery-full", "7-day battery", "Fast-charging, IP67 water resistant and built for daily adventures."],
        ["fa-bell", "Smart alerts", "Battery, offline, geofence and subscription notifications that matter."],
      ]
        .map(
          ([i, t, d]) => `<article class="card card-hover" data-aos="fade-up">
        <div class="feature-icon"><i class="fa-solid ${i}"></i></div><h3>${t}</h3><p class="small">${d}</p></article>`
        )
        .join("")}
    </div>
  </div></section>

  <section class="section" style="background:var(--bg-elevated)"><div class="container">
    <div class="row-between"><div><h2>Featured products</h2><p>Genuine Petecho hardware and accessories.</p></div>
      <a class="btn btn-ghost" href="/shop.html">View all</a></div>
    <div class="grid grid-3 mt-3" id="featured-products"></div>
  </div></section>

  <section class="section"><div class="container center" data-aos="zoom-in">
    <div class="card" style="padding:3rem 1.5rem">
      <h2>Petecho Premium</h2>
      <p>Unlimited GPS tracking, live camera, geofence alerts, location history and Lost Pet Mode.</p>
      <div class="price" style="font-size:2.6rem">₱1,299<span class="muted" style="font-size:1rem">/month</span></div>
      <div class="row mt-2" style="justify-content:center">
        <a class="btn" href="/subscription.html">Start Premium</a>
        <a class="btn btn-ghost" href="/pricing.html">Compare plans</a>
      </div>
    </div>
  </div></section>
</main>`,
  scripts: ["shop.js"],
});

/* ---------------- auth pages ---------------- */
const authShell = (title, inner) => `<main id="main"><div class="auth-wrap">
  <aside class="auth-aside">
    <span class="eyebrow" style="background:rgba(255,255,255,.18);color:#fff">Petecho</span>
    <h2>${title}</h2>
    <p>Join thousands of Filipino pet parents keeping their companions safe with GPS, live camera and geofencing.</p>
    <ul>
      <li><i class="fa-solid fa-circle-check"></i> Live GPS tracking with 3-metre accuracy</li>
      <li><i class="fa-solid fa-circle-check"></i> Safe zones with instant geofence alerts</li>
      <li><i class="fa-solid fa-circle-check"></i> Lost Pet Mode with shareable tracking links</li>
      <li><i class="fa-solid fa-circle-check"></i> Shop, subscribe and track orders in one place</li>
    </ul>
  </aside>
  <section class="auth-panel">${inner}</section>
</div></main>`;

page({
  file: "login.html",
  title: "Sign in — Petecho",
  desc: "Sign in to your Petecho account to track your pets, manage your collar and view orders.",
  css: ["auth.css"],
  body: authShell("Welcome back to Petecho", `<div class="auth-card" data-aos="fade-up">
    <h1>Sign in</h1><p>Access your Petecho dashboard.</p>
    <div id="auth-notice" class="auth-notice hidden"></div>
    <div class="demo-box">
      <b>Demo accounts</b>
      Admin — admin@petecho.com / Admin123<br>Customer — user@petecho.com / User123
      <div class="row mt-1">
        <button class="btn btn-sm" data-demo="admin@petecho.com|Admin123">Use admin</button>
        <button class="btn btn-sm btn-ghost" data-demo="user@petecho.com|User123">Use customer</button>
      </div>
    </div>
    <form id="login-form" novalidate>
      <div class="field"><label for="l-email">Email address</label><input id="l-email" name="email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="l-pass">Password</label>
        <div class="password-wrap"><input id="l-pass" name="password" type="password" autocomplete="current-password" required>
        <button type="button" class="password-toggle" aria-label="Show password"><i class="fa-regular fa-eye"></i></button></div></div>
      <div class="row-between"><label class="checkbox-row" style="font-weight:500"><input type="checkbox" name="remember"> Remember me</label>
        <a class="small" href="/forgot-password.html">Forgot password?</a></div>
      <button class="btn btn-block mt-2" type="submit">Sign in</button>
    </form>
    <p class="auth-alt">New to Petecho? <a href="/signup.html">Create an account</a></p>
  </div>`),
  scripts: ["auth.js"],
});

page({
  file: "signup.html",
  title: "Create your account — Petecho",
  desc: "Create a free Petecho account to register pets, pair a smart collar and shop Petecho hardware.",
  css: ["auth.css"],
  body: authShell("Start protecting your pet today", `<div class="auth-card" data-aos="fade-up">
    <h1>Create account</h1><p>It takes less than a minute.</p>
    <form id="signup-form" novalidate>
      <div class="field"><label for="s-name">Full name</label><input id="s-name" name="name" autocomplete="name" required></div>
      <div class="field"><label for="s-email">Email address</label><input id="s-email" name="email" type="email" autocomplete="email" required></div>
      <div class="field"><label for="s-mobile">Mobile number</label><input id="s-mobile" name="mobile" autocomplete="tel" placeholder="+63 9XX XXX XXXX" required></div>
      <div class="field"><label for="s-pass">Password</label>
        <div class="password-wrap"><input id="s-pass" name="password" type="password" autocomplete="new-password" required>
        <button type="button" class="password-toggle" aria-label="Show password"><i class="fa-regular fa-eye"></i></button></div>
        <div class="strength" id="strength"><span></span></div></div>
      <div class="field"><label for="s-conf">Confirm password</label>
        <div class="password-wrap"><input id="s-conf" name="confirm" type="password" autocomplete="new-password" required>
        <button type="button" class="password-toggle" aria-label="Show password"><i class="fa-regular fa-eye"></i></button></div></div>
      <label class="checkbox-row" style="font-weight:500"><input type="checkbox" name="terms"> I agree to the <a href="/terms.html">Terms</a> and <a href="/privacy.html">Privacy Policy</a></label>
      <button class="btn btn-block mt-2" type="submit">Create account</button>
    </form>
    <p class="auth-alt">Already have an account? <a href="/login.html">Sign in</a></p>
  </div>`),
  scripts: ["auth.js"],
});

page({
  file: "forgot-password.html",
  title: "Reset your password — Petecho",
  desc: "Request a Petecho password reset link and set a new password for your account.",
  css: ["auth.css"],
  body: authShell("Account recovery", `<div class="auth-card" data-aos="fade-up">
    <div id="forgot-step">
      <h1>Forgot password</h1><p>Enter your email and we'll simulate a reset link.</p>
      <form id="forgot-form" novalidate>
        <div class="field"><label for="f-email">Email address</label><input id="f-email" name="email" type="email" required></div>
        <button class="btn btn-block" type="submit">Send reset link</button>
      </form>
      <p class="auth-alt"><a href="/login.html">Back to sign in</a></p>
    </div>
    <div id="reset-step" class="hidden">
      <h1>Set a new password</h1><p>Resetting the password for <strong id="reset-email-label"></strong>.</p>
      <form id="reset-form" novalidate>
        <div class="field"><label for="r-pass">New password</label>
          <div class="password-wrap"><input id="r-pass" name="password" type="password" required>
          <button type="button" class="password-toggle" aria-label="Show password"><i class="fa-regular fa-eye"></i></button></div></div>
        <div class="field"><label for="r-conf">Confirm new password</label><input id="r-conf" name="confirm" type="password" required></div>
        <button class="btn btn-block" type="submit">Update password</button>
      </form>
    </div>
  </div>`),
  scripts: ["auth.js"],
});

/* ---------------- app pages ---------------- */
page({ file: "user-dashboard.html", title: "My Dashboard — Petecho", desc: "Your Petecho dashboard: pets, device health, subscription, notifications and recent orders.",
  css: ["dashboard.css", "shop.css"], body: `<div class="app-shell" id="app-shell" data-page="dashboard"></div>`, scripts: ["dashboard.js"] });

page({ file: "pets.html", title: "My Pets — Petecho", desc: "Add, edit and manage pet profiles, smart collars, medical info and vaccination records.",
  css: ["dashboard.css"], body: `<div class="app-shell" id="app-shell" data-page="pets"></div>`, scripts: ["pets.js"] });

page({ file: "tracking.html", title: "Live GPS Tracking — Petecho", desc: "Follow your pet in real time with live GPS tracking, safe zones, route history and Lost Pet Mode.",
  css: ["dashboard.css"], body: `<div class="app-shell" id="app-shell" data-page="tracking"></div>`, scripts: ["tracking.js"], leaflet: true });

page({ file: "orders.html", title: "My Orders — Petecho", desc: "Track Petecho orders, view demo invoices and cancel pending orders.",
  css: ["dashboard.css", "shop.css"], body: `<div class="app-shell" id="app-shell" data-page="orders"></div>`, scripts: ["orders.js"] });

page({ file: "profile.html", title: "My Profile — Petecho", desc: "Update your Petecho profile, change your password and manage saved delivery addresses.",
  css: ["dashboard.css"], body: `<div class="app-shell" id="app-shell" data-page="profile"></div>`, scripts: ["orders.js"] });

page({ file: "admin-dashboard.html", title: "Admin Console — Petecho", desc: "Petecho administration: users, pets, products, inventory, orders, subscriptions and analytics.",
  css: ["dashboard.css", "admin.css", "shop.css"], body: `<div class="app-shell" id="app-shell" data-page="admin"></div>`, scripts: ["admin.js"], chart: true });

/* ---------------- commerce ---------------- */
page({
  file: "shop.html", title: "Shop Smart Collars & Accessories — Petecho",
  desc: "Buy the Petecho Smart Collar, GPS tracker module, replacement batteries and charging accessories.",
  css: ["shop.css"],
  body: `<main id="main">${pageHead("Shop", "Petecho Shop", "Genuine Petecho hardware, shipped nationwide with a 1-year warranty.")}
  <section class="container">
    <div class="toolbar row">
      <input id="shop-search" placeholder="Search products…" aria-label="Search products" style="max-width:320px">
      <select id="shop-sort" aria-label="Sort products" style="max-width:220px">
        <option value="featured">Sort: Featured</option><option value="low">Price: low to high</option>
        <option value="high">Price: high to low</option><option value="name">Name A–Z</option>
      </select>
    </div>
    <div class="grid grid-3 mt-2" id="shop-grid"></div>
  </section></main>`,
  scripts: ["shop.js"],
});

page({ file: "product.html", title: "Product — Petecho", desc: "Petecho product details, specifications and pricing.",
  css: ["shop.css"], body: `<main id="main"><section class="container" style="padding-top:2rem"><div id="product-detail"></div></section></main>`, scripts: ["shop.js"] });

page({ file: "cart.html", title: "Shopping Cart — Petecho", desc: "Review your Petecho cart, adjust quantities and continue to secure checkout.",
  css: ["shop.css"], body: `<main id="main">${pageHead("Cart", "Shopping Cart", "Review your items before checking out.")}<section class="container"><div id="cart-page"></div></section></main>`, scripts: ["cart.js"] });

page({ file: "wishlist.html", title: "Wishlist — Petecho", desc: "Your saved Petecho products, ready to move into the cart.",
  css: ["shop.css"], body: `<main id="main">${pageHead("Wishlist", "My Wishlist", "Products you saved for later.")}<section class="container"><div class="grid grid-3" id="wishlist-grid"></div></section></main>`, scripts: ["shop.js"] });

page({ file: "checkout.html", title: "Checkout — Petecho", desc: "Complete your Petecho order: delivery details, map pin location, payment method and review.",
  css: ["shop.css"], body: `<main id="main">${pageHead("Checkout", "Checkout", "Four quick steps to get Petecho on its way.")}<section class="container"><div id="checkout-page"></div></section></main>`, scripts: ["checkout.js"], leaflet: true });

page({ file: "order-success.html", title: "Order Confirmed — Petecho", desc: "Your Petecho order has been placed successfully.",
  css: ["shop.css"], body: `<main id="main"><section class="container"><div id="success-page"></div></section></main>`, scripts: ["orders.js"] });

page({ file: "subscription.html", title: "Petecho Premium — Subscription", desc: "Petecho Premium at ₱1,299/month: unlimited GPS tracking, live camera, geofence alerts and Lost Pet Mode.",
  css: ["shop.css"], body: `<main id="main">${pageHead("Premium", "Petecho Premium", "Everything unlocked for the pets who go everywhere with you.")}<section class="container"><div id="sub-page"></div></section></main>`, scripts: ["orders.js"] });

/* ---------------- marketing / info ---------------- */
const featureBlocks = [
  ["fa-location-crosshairs", "Real-time GPS", "GPS, LTE-M and Wi-Fi positioning combine for 3-metre accuracy with second-by-second updates."],
  ["fa-video", "Live collar camera", "A wide-angle, low-light camera streams straight to your dashboard."],
  ["fa-draw-polygon", "Geofencing", "Unlimited safe zones with entry and exit alerts you actually notice."],
  ["fa-route", "Route history", "Replay every walk with distance, speed and timestamps."],
  ["fa-triangle-exclamation", "Lost Pet Mode", "High-frequency tracking, emergency contact and a shareable tracking link."],
  ["fa-battery-full", "7-day battery", "Fast charge in 45 minutes; power-saver mode doubles the runtime."],
  ["fa-droplet", "IP67 water resistant", "Rain, mud and quick swims are all fine."],
  ["fa-bell", "Smart notifications", "Battery, offline, geofence, lost pet and subscription alerts."],
  ["fa-lock", "Private by design", "Your location data is yours — encrypted and never sold."],
];

page({
  file: "features.html", title: "Features — Petecho Smart Pet Collar",
  desc: "Explore Petecho features: live GPS tracking, collar camera, geofencing, route history, Lost Pet Mode and smart alerts.",
  body: `<main id="main">${pageHead("Features", "Built for peace of mind", "Every Petecho feature exists for one reason: getting your pet home safely.")}
  <section class="container section" style="padding-top:0"><div class="grid grid-3">
    ${featureBlocks.map(([i, t, d]) => `<article class="card card-hover" data-aos="fade-up"><div class="feature-icon"><i class="fa-solid ${i}"></i></div><h3>${t}</h3><p class="small">${d}</p></article>`).join("")}
  </div></section></main>`,
});

page({
  file: "pricing.html", title: "Pricing & Plans — Petecho",
  desc: "Petecho pricing: free plan for basics, Petecho Premium at ₱1,299/month for unlimited tracking and live camera.",
  css: ["shop.css"],
  body: `<main id="main">${pageHead("Pricing", "Simple, honest pricing", "Buy the collar once. Add Premium whenever you want more.")}
  <section class="container section" style="padding-top:0"><div class="grid grid-3">
    <article class="card" data-aos="fade-up"><h3>Free</h3><div class="price">₱0</div>
      <ul class="grid mt-2" style="list-style:none;padding:0;gap:.5rem">
        <li><i class="fa-solid fa-check"></i> 1 pet profile</li><li><i class="fa-solid fa-check"></i> Location every 30 minutes</li>
        <li><i class="fa-solid fa-check"></i> Order tracking</li></ul>
      <a class="btn btn-ghost btn-block mt-2" href="/signup.html">Create account</a></article>
    <article class="card" data-aos="fade-up" style="border:2px solid var(--primary)"><span class="pill pill-primary">Premium</span>
      <h3 class="mt-1">Petecho Premium</h3><div class="price">₱1,299<span class="muted" style="font-size:1rem">/mo</span></div>
      <ul class="grid mt-2" style="list-style:none;padding:0;gap:.5rem">
        ${["Unlimited GPS Tracking", "Live Camera", "Geofence Alerts", "Location History", "Lost Pet Mode", "Premium Notifications"].map((b) => `<li><i class="fa-solid fa-check" style="color:var(--success)"></i> ${b}</li>`).join("")}
      </ul><a class="btn btn-block mt-2" href="/subscription.html">Subscribe</a></article>
    <article class="card" data-aos="fade-up"><h3>Hardware</h3><div class="price">from ₱159</div>
      <ul class="grid mt-2" style="list-style:none;padding:0;gap:.5rem">
        <li><i class="fa-solid fa-check"></i> Petecho Smart Collar — ₱159</li><li><i class="fa-solid fa-check"></i> GPS Tracker Module — ₱299</li>
        <li><i class="fa-solid fa-check"></i> Replacement Battery — ₱299</li><li><i class="fa-solid fa-check"></i> Charging Accessories — ₱159</li></ul>
      <a class="btn btn-ghost btn-block mt-2" href="/shop.html">Visit shop</a></article>
  </div></section></main>`,
});

page({
  file: "about.html", title: "About Petecho — IoT Smart Pet Safety",
  desc: "Petecho is a Filipino IoT startup building smart pet collars with GPS tracking and live camera so no pet is ever lost.",
  body: `<main id="main">${pageHead("About", "We build technology that brings pets home", "Petecho started in Manila after one missing dog and three sleepless nights.")}
  <section class="container section" style="padding-top:0">
    <div class="grid grid-2">
      <div class="card" data-aos="fade-up"><h3>Our mission</h3><p>Make pet safety effortless with hardware and software designed together — beautiful, reliable and affordable for Filipino families.</p></div>
      <div class="card" data-aos="fade-up"><h3>Our promise</h3><p>Accurate tracking, honest pricing, real support and privacy you can trust. Your location data is never sold.</p></div>
    </div>
    <div class="grid grid-4 mt-3">
      ${[["12,400+", "Pets protected"], ["3 m", "GPS accuracy"], ["99.2%", "Device uptime"], ["4.9/5", "Owner rating"]]
        .map(([v, l]) => `<div class="card center" data-aos="zoom-in"><div class="stat-value">${v}</div><div class="stat-label">${l}</div></div>`).join("")}
    </div>
  </section></main>`,
});

page({
  file: "faq.html", title: "FAQs — Petecho Smart Pet Collar",
  desc: "Answers to common questions about Petecho GPS accuracy, battery life, water resistance, Premium and delivery.",
  body: `<main id="main">${pageHead("FAQs", "Frequently asked questions", "Everything owners ask before and after buying Petecho.")}
  <section class="container section" style="padding-top:0"><div class="card" id="faq-list"></div></section></main>
  <script>document.addEventListener("DOMContentLoaded",function(){
    var c=DB.content();document.getElementById("faq-list").innerHTML=c.faqs.map(function(f){
      return '<div class="accordion-item"><button class="accordion-btn">'+PE.esc(f.q)+'<i class="fa-solid fa-chevron-down"></i></button><div class="accordion-panel"><p>'+PE.esc(f.a)+'</p></div></div>';
    }).join("");
    document.querySelectorAll(".accordion-btn").forEach(function(btn){btn.addEventListener("click",function(){
      var p=btn.nextElementSibling,open=p.style.maxHeight&&p.style.maxHeight!=="0px";
      p.style.maxHeight=open?"0px":p.scrollHeight+"px";btn.setAttribute("aria-expanded",String(!open));});});
  });</script>`,
});

page({
  file: "contact.html", title: "Contact Petecho — Support & Sales",
  desc: "Contact the Petecho team for sales, support, warranty and partnership enquiries.",
  body: `<main id="main">${pageHead("Contact", "Talk to Petecho", "We reply to every message within one business day.")}
  <section class="container section" style="padding-top:0"><div class="grid grid-2">
    <form class="card" id="contact-form" data-aos="fade-up">
      <div class="field"><label for="ct-name">Your name</label><input id="ct-name" required></div>
      <div class="field"><label for="ct-mail">Email</label><input id="ct-mail" type="email" required></div>
      <div class="field"><label for="ct-subject">Subject</label><input id="ct-subject" required></div>
      <div class="field"><label for="ct-message">Message</label><textarea id="ct-message" rows="5" required></textarea></div>
      <button class="btn btn-block" type="submit">Send message</button>
    </form>
    <div class="card" data-aos="fade-up"><div class="card-title"><i class="fa-solid fa-headset"></i> Contact details</div><div id="contact-info"></div>
      <a class="btn btn-ghost btn-block mt-2" href="${APP}" target="_blank" rel="noopener"><i class="fa-brands fa-android"></i> Download Android App</a></div>
  </div></section></main>
  <script>document.addEventListener("DOMContentLoaded",function(){
    var c=DB.content().contact;
    document.getElementById("contact-info").innerHTML='<div class="kv"><span>Email</span><strong>'+PE.esc(c.email)+'</strong></div>'+
      '<div class="kv"><span>Phone</span><strong>'+PE.esc(c.phone)+'</strong></div>'+
      '<div class="kv"><span>Office</span><strong>'+PE.esc(c.address)+'</strong></div>'+
      '<div class="kv"><span>Hours</span><strong>'+PE.esc(c.hours)+'</strong></div>';
    document.getElementById("contact-form").addEventListener("submit",function(e){e.preventDefault();e.target.reset();PE.toast("Thanks! Your message has been sent.","success");});
  });</script>`,
});

page({
  file: "support.html", title: "Support Center — Petecho",
  desc: "Petecho support: setup guides, troubleshooting, warranty claims and how to reach a human.",
  body: `<main id="main">${pageHead("Support", "Support center", "Setup help, troubleshooting and warranty support for your Petecho collar.")}
  <section class="container section" style="padding-top:0"><div class="grid grid-3">
    ${[
      ["fa-plug", "Pair your collar", "Open Pets, choose Add pet and enter the device ID printed on the collar clasp."],
      ["fa-battery-quarter", "Battery issues", "Charge for 45 minutes on the magnetic dock. Replace the pack after ~500 cycles."],
      ["fa-satellite-dish", "GPS offline", "Check the collar has signal, then power-cycle by holding the clasp button for 8 seconds."],
      ["fa-box", "Order & delivery", "Track any order from My Orders. Metro Manila arrives in 1–3 business days."],
      ["fa-shield-halved", "Warranty", "Every Petecho device includes a 1-year warranty against manufacturing defects."],
      ["fa-comments", "Talk to a human", "Message us from the Contact page — we reply within one business day."],
    ].map(([i, t, d]) => `<article class="card card-hover" data-aos="fade-up"><div class="feature-icon"><i class="fa-solid ${i}"></i></div><h3>${t}</h3><p class="small">${d}</p></article>`).join("")}
  </div></section></main>`,
});

const legal = (file, title, desc, heading, sections) =>
  page({
    file, title, desc,
    body: `<main id="main">${pageHead(heading, heading, desc)}
    <section class="container section" style="padding-top:0"><div class="card" data-aos="fade-up">
      ${sections.map(([h, p]) => `<h3>${h}</h3><p>${p}</p>`).join("")}
      <p class="small muted">Last updated ${new Date().toLocaleDateString("en-PH", { year: "numeric", month: "long", day: "numeric" })}.</p>
    </div></section></main>`,
  });

legal("privacy.html", "Privacy Policy — Petecho", "How Petecho collects, uses and protects your account, pet and location data.", "Privacy Policy", [
  ["Data we collect", "Account details (name, email, mobile), pet profiles, collar telemetry such as location, battery and signal, plus order and delivery information."],
  ["How we use it", "To deliver tracking, geofencing and Lost Pet Mode, to fulfil orders, and to send safety notifications. We never sell your data."],
  ["Storage", "This demo stores all data locally in your browser via Local Storage. Production deployments use encrypted cloud storage."],
  ["Your rights", "You may access, correct, export or delete your data at any time from your profile, or by contacting hello@petecho.com."],
  ["Cookies", "We only store your theme preference and session locally — no third-party advertising trackers."],
]);

legal("terms.html", "Terms & Conditions — Petecho", "The terms that govern your use of Petecho hardware, software and subscriptions.", "Terms & Conditions", [
  ["Using Petecho", "You must be 18 or older to buy hardware or subscribe. Keep your account credentials secure."],
  ["Hardware & warranty", "Petecho devices carry a 1-year limited warranty covering manufacturing defects, excluding damage from misuse."],
  ["Subscriptions", "Petecho Premium bills monthly at ₱1,299 and may be cancelled at any time; access runs to the end of the paid period."],
  ["Service availability", "GPS accuracy depends on satellite and network coverage. Petecho is a safety aid, not a guarantee against loss."],
  ["Orders & returns", "Unopened hardware may be returned within 7 days of delivery. Shipping fees are non-refundable."],
]);

console.log("Generated Petecho pages.");
