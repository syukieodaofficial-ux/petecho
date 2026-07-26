/* Petecho — authentication (login, signup, forgot/reset password) */
(function () {
  "use strict";
  const { $, toast, esc } = PE;

  const validEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
  const validMobile = (v) => /^[0-9+\-\s()]{7,20}$/.test(v);

  function setError(input, msg) {
    const holder = input.closest(".field");
    let el = holder.querySelector(".field-error");
    if (!el) {
      el = document.createElement("span");
      el.className = "field-error";
      holder.appendChild(el);
    }
    el.textContent = msg || "";
    input.setAttribute("aria-invalid", msg ? "true" : "false");
    return !msg;
  }

  function redirectFor(user) {
    const back = sessionStorage.getItem("pe_redirect");
    sessionStorage.removeItem("pe_redirect");
    if (back && user.role === "customer" && !back.includes("admin")) return back;
    return user.role === "admin" ? "/admin-dashboard.html" : "/user-dashboard.html";
  }

  function startSession(user) {
    DB.setSession({ id: user.id, name: user.name, email: user.email, role: user.role, photo: user.photo || "" });
  }

  /* password visibility toggles */
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".password-toggle");
    if (!t) return;
    const input = t.parentElement.querySelector("input");
    const show = input.type === "password";
    input.type = show ? "text" : "password";
    t.innerHTML = `<i class="fa-regular ${show ? "fa-eye-slash" : "fa-eye"}"></i>`;
    t.setAttribute("aria-label", show ? "Hide password" : "Show password");
  });

  function initNotice() {
    const msg = sessionStorage.getItem("pe_auth_msg");
    const box = $("#auth-notice");
    if (msg && box) {
      box.textContent = msg;
      box.classList.remove("hidden");
      sessionStorage.removeItem("pe_auth_msg");
    }
  }

  /* ---------------- login ---------------- */
  function initLogin() {
    const form = $("#login-form");
    if (!form) return;
    if (DB.isLoggedIn()) location.replace(redirectFor(DB.session()));

    document.querySelectorAll("[data-demo]").forEach((b) =>
      b.addEventListener("click", () => {
        const [email, pass] = b.dataset.demo.split("|");
        form.email.value = email;
        form.password.value = pass;
        toast("Demo credentials filled in.", "info");
      })
    );

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      let ok = setError(form.email, validEmail(form.email.value.trim()) ? "" : "Enter a valid email address.");
      ok = setError(form.password, form.password.value ? "" : "Password is required.") && ok;
      if (!ok) return;

      const user = DB.userByEmail(form.email.value.trim());
      if (!user || user.password !== form.password.value) {
        toast("Incorrect email or password.", "error");
        return setError(form.password, "Incorrect email or password.");
      }
      if (user.status === "suspended") return toast("This account is suspended. Contact support.", "error");

      const btn = form.querySelector("button[type=submit]");
      btn.disabled = true;
      btn.innerHTML = '<i class="fa-solid fa-circle-notch fa-spin"></i> Signing in…';
      startSession(user);
      setTimeout(() => (location.href = redirectFor(user)), 650);
    });
  }

  /* ---------------- signup ---------------- */
  function initSignup() {
    const form = $("#signup-form");
    if (!form) return;

    form.password.addEventListener("input", () => {
      const v = form.password.value;
      const score = [/.{8,}/, /[A-Z]/, /[a-z]/, /[0-9]/].filter((r) => r.test(v)).length;
      const bar = $("#strength span");
      if (!bar) return;
      bar.style.width = score * 25 + "%";
      bar.style.background = score < 2 ? "var(--danger)" : score < 4 ? "var(--warning)" : "var(--success)";
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const mobile = form.mobile.value.trim();
      const pass = form.password.value;
      const confirm = form.confirm.value;

      let ok = setError(form.name, name.length >= 3 ? "" : "Please enter your full name.");
      ok = setError(form.email, validEmail(email) ? "" : "Enter a valid email address.") && ok;
      ok = setError(form.mobile, validMobile(mobile) ? "" : "Enter a valid mobile number.") && ok;
      ok = setError(form.password, /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(pass) ? "" : "At least 8 characters with a letter and a number.") && ok;
      ok = setError(form.confirm, pass === confirm ? "" : "Passwords do not match.") && ok;
      if (form.terms && !form.terms.checked) {
        ok = false;
        toast("Please accept the Terms & Conditions.", "warn");
      }
      if (!ok) return;
      if (DB.userByEmail(email)) return setError(form.email, "An account with this email already exists.");

      const user = {
        id: DB.uid("usr"), name, email, mobile, password: pass,
        role: "customer", status: "active", photo: "", createdAt: Date.now(),
      };
      DB.addUser(user);
      DB.notify(user.id, "Welcome to Petecho", "Your account is ready. Add your first pet to start tracking.", "system");
      startSession(user);
      toast("Account created. Welcome to Petecho!", "success");
      setTimeout(() => (location.href = "/user-dashboard.html"), 700);
    });
  }

  /* ---------------- forgot / reset ---------------- */
  function initForgot() {
    const form = $("#forgot-form");
    if (!form) return;

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const email = form.email.value.trim();
      if (!setError(form.email, validEmail(email) ? "" : "Enter a valid email address.")) return;
      const user = DB.userByEmail(email);
      if (!user) return setError(form.email, "No Petecho account uses that email.");
      sessionStorage.setItem("pe_reset_email", email);
      $("#forgot-step").classList.add("hidden");
      $("#reset-step").classList.remove("hidden");
      $("#reset-email-label").textContent = email;
      toast("Reset link simulated — continue below.", "success");
    });

    const reset = $("#reset-form");
    reset.addEventListener("submit", (e) => {
      e.preventDefault();
      const pass = reset.password.value;
      const confirm = reset.confirm.value;
      let ok = setError(reset.password, /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(pass) ? "" : "At least 8 characters with a letter and a number.");
      ok = setError(reset.confirm, pass === confirm ? "" : "Passwords do not match.") && ok;
      if (!ok) return;
      const user = DB.userByEmail(sessionStorage.getItem("pe_reset_email"));
      if (!user) return toast("Session expired, start again.", "error");
      DB.updateUser(user.id, { password: pass });
      sessionStorage.removeItem("pe_reset_email");
      toast("Password updated. You can sign in now.", "success");
      setTimeout(() => (location.href = "/login.html"), 900);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initNotice();
    initLogin();
    initSignup();
    initForgot();
  });
})();
