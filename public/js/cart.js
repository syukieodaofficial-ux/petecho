/* Petecho — shopping cart */
(function () {
  "use strict";
  const SHIPPING = 120;
  document.addEventListener("DOMContentLoaded", () => {
    const mount = document.getElementById("cart-page");
    if (!mount) return;
    const { PESO, esc, toast } = PE;
    const s = PE.requireAuth();
    if (!s) return;

    function render() {
      const items = DB.cart(s.id);
      const subtotal = items.reduce((a, c) => a + c.price * c.qty, 0);
      const shipping = items.length ? SHIPPING : 0;
      mount.innerHTML = `
        <div class="cart-layout">
          <div class="card">
            <div class="row-between">
              <div class="card-title" style="margin:0"><i class="fa-solid fa-bag-shopping"></i> Cart (${items.length} item${items.length === 1 ? "" : "s"})</div>
              <a class="btn btn-sm btn-ghost" href="/shop.html"><i class="fa-solid fa-arrow-left"></i> Continue shopping</a>
            </div>
            <div class="mt-2">
              ${
                items.length
                  ? items
                      .map((c) => {
                        const p = DB.productById(c.id) || {};
                        return `<div class="cart-item">
                    <div class="cart-thumb">${c.image ? `<img src="${c.image}" alt="" style="width:100%;height:100%;object-fit:cover;border-radius:inherit">` : `<i class="fa-solid ${esc(c.icon || "fa-box")}"></i>`}</div>
                    <div>
                      <strong>${esc(c.name)}</strong>
                      <div class="small muted">${PESO(c.price)} each · ${p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}</div>
                      <div class="row mt-1">
                        <div class="qty">
                          <button data-dec="${c.id}" aria-label="Decrease quantity">−</button>
                          <span>${c.qty}</span>
                          <button data-inc="${c.id}" aria-label="Increase quantity">+</button>
                        </div>
                        <button class="btn btn-sm btn-ghost" data-rm="${c.id}"><i class="fa-solid fa-trash"></i> Remove</button>
                      </div>
                    </div>
                    <strong>${PESO(c.price * c.qty)}</strong>
                  </div>`;
                      })
                      .join("")
                  : `<div class="empty"><i class="fa-solid fa-bag-shopping"></i>Your cart is empty. <a href="/shop.html">Start shopping</a>.</div>`
              }
            </div>
          </div>
          <div class="card sticky">
            <div class="card-title"><i class="fa-solid fa-receipt"></i> Order summary</div>
            <div class="summary-row"><span>Subtotal</span><span>${PESO(subtotal)}</span></div>
            <div class="summary-row"><span>Shipping</span><span>${PESO(shipping)}</span></div>
            <div class="summary-row summary-total"><span>Total</span><span>${PESO(subtotal + shipping)}</span></div>
            <a class="btn btn-block mt-2 ${items.length ? "" : "disabled"}" href="/checkout.html">Proceed to checkout</a>
            <p class="small muted mt-2 center">Secure demo checkout · COD, GCash, Maya & cards</p>
          </div>
        </div>`;
    }
    render();

    mount.addEventListener("click", (e) => {
      const inc = e.target.closest("[data-inc]");
      const dec = e.target.closest("[data-dec]");
      const rm = e.target.closest("[data-rm]");
      let items = DB.cart(s.id);
      if (inc) {
        const line = items.find((c) => c.id === inc.dataset.inc);
        const p = DB.productById(line.id);
        if (line.qty + 1 > (p ? p.stock : 0)) return toast("No more stock available.", "warn");
        line.qty++;
      }
      if (dec) {
        const line = items.find((c) => c.id === dec.dataset.dec);
        line.qty = Math.max(1, line.qty - 1);
      }
      if (rm) items = items.filter((c) => c.id !== rm.dataset.rm);
      if (inc || dec || rm) {
        DB.saveCart(s.id, items);
        render();
        PE.buildNav();
      }
    });
  });
  window.PE_SHIPPING = SHIPPING;
})();
