/* ==========================================================================
   Petecho — Local Storage data layer (backend-swappable)
   Every read/write goes through DB.* so a real API can replace it later.
   ========================================================================== */
(function (global) {
  "use strict";

  const KEYS = {
    users: "pe_users",
    session: "pe_session",
    pets: "pe_pets",
    products: "pe_products",
    cart: "pe_cart",
    wishlist: "pe_wishlist",
    orders: "pe_orders",
    addresses: "pe_addresses",
    notifications: "pe_notifications",
    theme: "pe_theme",
    subscriptions: "pe_subscriptions",
    geofences: "pe_geofences",
    content: "pe_content",
    seeded: "pe_seeded_v1",
  };

  const read = (k, fb) => {
    try {
      const raw = localStorage.getItem(k);
      return raw ? JSON.parse(raw) : fb;
    } catch (e) {
      return fb;
    }
  };
  const write = (k, v) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch (e) {
      console.warn("Storage full", e);
    }
    return v;
  };
  const uid = (p) => p + "_" + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);

  /* ---------------- seed ---------------- */
  const SEED_PRODUCTS = [
    {
      id: "prd_collar",
      name: "Petecho Smart Collar",
      price: 159,
      icon: "fa-shield-dog",
      category: "Collar",
      stock: 42,
      active: true,
      description:
        "The flagship Petecho collar: GPS tracking, live camera, two-way audio and a 7-day battery in a lightweight, water-resistant shell.",
      features: ["Live GPS + camera", "IP67 water resistant", "7-day battery", "Adjustable comfort strap"],
    },
    {
      id: "prd_gps",
      name: "GPS Tracker Module",
      price: 299,
      icon: "fa-satellite-dish",
      category: "Module",
      stock: 24,
      active: true,
      description:
        "Snap-on precision GPS module with LTE-M fallback for dense-city accuracy down to 3 meters and instant geofence alerts.",
      features: ["3m accuracy", "LTE-M fallback", "Geofence engine", "Snap-on mount"],
    },
    {
      id: "prd_battery",
      name: "Replacement Battery",
      price: 299,
      icon: "fa-battery-full",
      category: "Power",
      stock: 8,
      active: true,
      description: "Genuine long-life battery pack for the Petecho Smart Collar. Keeps tracking alive for another 7 days per charge.",
      features: ["7-day runtime", "Fast charge 45 min", "Safety certified", "Tool-free swap"],
    },
    {
      id: "prd_charger",
      name: "Charging Accessories",
      price: 159,
      icon: "fa-plug-circle-bolt",
      category: "Power",
      stock: 0,
      active: true,
      description: "Magnetic charging dock, braided USB-C cable and travel pouch, so your collar is always ready to go.",
      features: ["Magnetic dock", "Braided USB-C", "Travel pouch", "LED charge status"],
    },
  ];

  function seed() {
    if (localStorage.getItem(KEYS.seeded)) {
      if (!read(KEYS.products, []).length) write(KEYS.products, SEED_PRODUCTS);
      return;
    }
    write(KEYS.users, [
      {
        id: "usr_admin",
        name: "Petecho Admin",
        email: "admin@petecho.com",
        mobile: "+63 917 000 0001",
        password: "Admin123",
        role: "admin",
        status: "active",
        photo: "",
        createdAt: Date.now() - 86400000 * 120,
      },
      {
        id: "usr_demo",
        name: "Ana Dela Cruz",
        email: "user@petecho.com",
        mobile: "+63 917 555 0123",
        password: "User123",
        role: "customer",
        status: "active",
        photo: "",
        createdAt: Date.now() - 86400000 * 40,
      },
    ]);
    write(KEYS.products, SEED_PRODUCTS);
    write(KEYS.pets, [
      {
        id: "pet_milo",
        userId: "usr_demo",
        name: "Milo",
        breed: "Golden Retriever",
        age: 3,
        weight: 28,
        gender: "Male",
        photo: "",
        medical: "Mild pollen allergy. On monthly heartworm prevention.",
        vaccines: [
          { id: "vac_1", name: "Rabies", date: "2026-02-10" },
          { id: "vac_2", name: "5-in-1 (DHPPi)", date: "2026-01-05" },
        ],
        collarId: "PE-COLLAR-4821",
        battery: 78,
        signal: 92,
        cameraOnline: true,
        gpsOnline: true,
        lostMode: false,
        lat: 14.5995,
        lng: 120.9842,
      },
      {
        id: "pet_luna",
        userId: "usr_demo",
        name: "Luna",
        breed: "Persian Cat",
        age: 2,
        weight: 4.5,
        gender: "Female",
        photo: "",
        medical: "Healthy. Indoor cat.",
        vaccines: [{ id: "vac_3", name: "Feline 3-in-1", date: "2026-03-22" }],
        collarId: "PE-COLLAR-7734",
        battery: 21,
        signal: 64,
        cameraOnline: false,
        gpsOnline: true,
        lostMode: false,
        lat: 14.6042,
        lng: 120.9822,
      },
    ]);
    write(KEYS.notifications, [
      n("usr_demo", "Low battery", "Luna's collar battery is at 21%. Charge it soon.", "battery", "warn"),
      n("usr_demo", "Geofence alert", "Milo left the safe zone “Home Garden” at 4:12 PM.", "geofence", "info"),
      n("usr_demo", "Subscription reminder", "Your Petecho Premium trial ends in 5 days.", "subscription", "info"),
    ]);
    write(KEYS.orders, [
      {
        id: "ord_seed1",
        code: "PE-240118",
        userId: "usr_demo",
        userName: "Ana Dela Cruz",
        userEmail: "user@petecho.com",
        items: [{ id: "prd_collar", name: "Petecho Smart Collar", price: 159, qty: 1, icon: "fa-shield-dog" }],
        subtotal: 159,
        shipping: 120,
        total: 279,
        status: "Delivered",
        payment: "Cash on Delivery",
        tracking: "PXPRESS-8891233",
        address: {
          name: "Ana Dela Cruz",
          mobile: "+63 917 555 0123",
          email: "user@petecho.com",
          house: "14B",
          street: "Mabini St.",
          barangay: "Barangay 659",
          city: "Manila",
          province: "Metro Manila",
          zip: "1000",
          notes: "Leave with the guard.",
          lat: 14.5995,
          lng: 120.9842,
        },
        createdAt: Date.now() - 86400000 * 12,
      },
    ]);
    write(KEYS.subscriptions, [
      {
        id: "sub_demo",
        userId: "usr_demo",
        userName: "Ana Dela Cruz",
        plan: "Petecho Premium",
        price: 1299,
        status: "active",
        startedAt: Date.now() - 86400000 * 10,
        expiresAt: Date.now() + 86400000 * 20,
      },
    ]);
    write(KEYS.geofences, [
      { id: "gf_home", userId: "usr_demo", petId: "pet_milo", name: "Home Garden", lat: 14.5995, lng: 120.9842, radius: 180 },
    ]);
    write(KEYS.content, defaultContent());
    write(KEYS.addresses, []);
    write(KEYS.cart, {});
    write(KEYS.wishlist, {});
    localStorage.setItem(KEYS.seeded, "1");
  }

  function n(userId, title, message, type, level) {
    return { id: uid("ntf"), userId, title, message, type, level: level || "info", read: false, createdAt: Date.now() };
  }

  function defaultContent() {
    return {
      banner: {
        eyebrow: "IoT Smart Pet Collar",
        title: "Never lose sight of the ones who never leave your side.",
        subtitle:
          "Petecho pairs a GPS + live-camera smart collar with a beautifully simple app, so you always know where your pet is — and what they see.",
      },
      subscriptionPrice: 1299,
      featured: ["prd_collar", "prd_gps"],
      contact: {
        email: "hello@petecho.com",
        phone: "+63 2 8555 1299",
        address: "Level 12, Bonifacio Technology Center, Taguig, Metro Manila",
        hours: "Mon–Sat, 9:00 AM – 7:00 PM (PHT)",
      },
      faqs: [
        { q: "How accurate is Petecho GPS tracking?", a: "Petecho combines GPS, LTE-M and Wi-Fi positioning for accuracy down to about 3 meters outdoors and roughly 10 meters indoors." },
        { q: "How long does the collar battery last?", a: "Up to 7 days on a single charge with live tracking on, or up to 14 days in power-saver mode." },
        { q: "Is the collar waterproof?", a: "The collar is IP67 rated — it handles rain, mud and quick swims without issue." },
        { q: "What does Petecho Premium include?", a: "Unlimited GPS tracking, live camera, geofence alerts, full location history, Lost Pet Mode and premium notifications for ₱1,299/month." },
        { q: "Can I track more than one pet?", a: "Yes. Add as many pets as you like and pair a collar with each one from your dashboard." },
        { q: "Do you deliver nationwide?", a: "Yes, we ship anywhere in the Philippines. Metro Manila orders usually arrive in 1–3 business days." },
      ],
    };
  }

  /* ---------------- API ---------------- */
  const DB = {
    KEYS,
    uid,
    read,
    write,
    seed,
    reset() {
      Object.values(KEYS).forEach((k) => localStorage.removeItem(k));
      seed();
    },

    /* users */
    users: () => read(KEYS.users, []),
    saveUsers: (u) => write(KEYS.users, u),
    userById(id) {
      return this.users().find((u) => u.id === id) || null;
    },
    userByEmail(email) {
      return this.users().find((u) => u.email.toLowerCase() === String(email).toLowerCase()) || null;
    },
    addUser(user) {
      const users = this.users();
      users.push(user);
      this.saveUsers(users);
      return user;
    },
    updateUser(id, patch) {
      const users = this.users().map((u) => (u.id === id ? { ...u, ...patch } : u));
      this.saveUsers(users);
      const s = this.session();
      if (s && s.id === id) this.setSession({ ...s, ...patch, password: undefined });
      return this.userById(id);
    },
    deleteUser(id) {
      this.saveUsers(this.users().filter((u) => u.id !== id));
      write(KEYS.pets, this.allPets().filter((p) => p.userId !== id));
    },

    /* session */
    session: () => read(KEYS.session, null),
    setSession: (s) => write(KEYS.session, s),
    clearSession: () => localStorage.removeItem(KEYS.session),
    isLoggedIn() {
      return !!this.session();
    },
    isAdmin() {
      const s = this.session();
      return !!s && s.role === "admin";
    },

    /* pets */
    allPets: () => read(KEYS.pets, []),
    savePets: (p) => write(KEYS.pets, p),
    pets(userId) {
      return this.allPets().filter((p) => p.userId === userId);
    },
    petById(id) {
      return this.allPets().find((p) => p.id === id) || null;
    },
    addPet(pet) {
      const pets = this.allPets();
      pets.push(pet);
      this.savePets(pets);
      return pet;
    },
    updatePet(id, patch) {
      this.savePets(this.allPets().map((p) => (p.id === id ? { ...p, ...patch } : p)));
      return this.petById(id);
    },
    deletePet(id) {
      this.savePets(this.allPets().filter((p) => p.id !== id));
      write(KEYS.geofences, this.geofences().filter((g) => g.petId !== id));
    },

    /* products */
    products: () => read(KEYS.products, []),
    saveProducts: (p) => write(KEYS.products, p),
    productById(id) {
      return this.products().find((p) => p.id === id) || null;
    },
    addProduct(p) {
      const list = this.products();
      list.push(p);
      this.saveProducts(list);
      return p;
    },
    updateProduct(id, patch) {
      this.saveProducts(this.products().map((p) => (p.id === id ? { ...p, ...patch } : p)));
      return this.productById(id);
    },
    deleteProduct(id) {
      this.saveProducts(this.products().filter((p) => p.id !== id));
    },

    /* cart & wishlist — keyed per user */
    cart(userId) {
      return read(KEYS.cart, {})[userId] || [];
    },
    saveCart(userId, items) {
      const all = read(KEYS.cart, {});
      all[userId] = items;
      write(KEYS.cart, all);
      return items;
    },
    wishlist(userId) {
      return read(KEYS.wishlist, {})[userId] || [];
    },
    saveWishlist(userId, ids) {
      const all = read(KEYS.wishlist, {});
      all[userId] = ids;
      write(KEYS.wishlist, all);
      return ids;
    },

    /* orders */
    orders: () => read(KEYS.orders, []),
    saveOrders: (o) => write(KEYS.orders, o),
    userOrders(userId) {
      return this.orders()
        .filter((o) => o.userId === userId)
        .sort((a, b) => b.createdAt - a.createdAt);
    },
    orderById(id) {
      return this.orders().find((o) => o.id === id || o.code === id) || null;
    },
    addOrder(order) {
      const list = this.orders();
      list.push(order);
      this.saveOrders(list);
      // inventory reduction
      order.items.forEach((it) => {
        const p = this.productById(it.id);
        if (p) this.updateProduct(p.id, { stock: Math.max(0, (p.stock || 0) - it.qty) });
      });
      return order;
    },
    updateOrder(id, patch) {
      this.saveOrders(this.orders().map((o) => (o.id === id ? { ...o, ...patch } : o)));
      return this.orderById(id);
    },

    /* addresses */
    addresses(userId) {
      return read(KEYS.addresses, []).filter((a) => a.userId === userId);
    },
    addAddress(a) {
      const list = read(KEYS.addresses, []);
      list.push(a);
      write(KEYS.addresses, list);
      return a;
    },
    deleteAddress(id) {
      write(KEYS.addresses, read(KEYS.addresses, []).filter((a) => a.id !== id));
    },

    /* notifications */
    allNotifications: () => read(KEYS.notifications, []),
    notifications(userId) {
      return this.allNotifications()
        .filter((x) => x.userId === userId || x.userId === "*")
        .sort((a, b) => b.createdAt - a.createdAt);
    },
    unreadCount(userId) {
      return this.notifications(userId).filter((x) => !x.read).length;
    },
    notify(userId, title, message, type, level) {
      const list = this.allNotifications();
      list.push(n(userId, title, message, type || "system", level));
      write(KEYS.notifications, list);
    },
    markRead(id) {
      write(KEYS.notifications, this.allNotifications().map((x) => (x.id === id ? { ...x, read: true } : x)));
    },
    markAllRead(userId) {
      write(
        KEYS.notifications,
        this.allNotifications().map((x) => (x.userId === userId || x.userId === "*" ? { ...x, read: true } : x))
      );
    },
    deleteNotification(id) {
      write(KEYS.notifications, this.allNotifications().filter((x) => x.id !== id));
    },
    clearNotifications(userId) {
      write(KEYS.notifications, this.allNotifications().filter((x) => x.userId !== userId && x.userId !== "*"));
    },

    /* subscriptions */
    subscriptions: () => read(KEYS.subscriptions, []),
    saveSubscriptions: (s) => write(KEYS.subscriptions, s),
    subscription(userId) {
      return this.subscriptions().find((s) => s.userId === userId) || null;
    },
    subscribe(user) {
      const list = this.subscriptions().filter((s) => s.userId !== user.id);
      const sub = {
        id: uid("sub"),
        userId: user.id,
        userName: user.name,
        plan: "Petecho Premium",
        price: this.content().subscriptionPrice,
        status: "pending",
        startedAt: Date.now(),
        expiresAt: Date.now() + 86400000 * 30,
      };
      list.push(sub);
      this.saveSubscriptions(list);
      return sub;
    },
    updateSubscription(id, patch) {
      this.saveSubscriptions(this.subscriptions().map((s) => (s.id === id ? { ...s, ...patch } : s)));
    },

    /* geofences */
    geofences: () => read(KEYS.geofences, []),
    userGeofences(userId) {
      return this.geofences().filter((g) => g.userId === userId);
    },
    addGeofence(g) {
      const list = this.geofences();
      list.push(g);
      write(KEYS.geofences, list);
      return g;
    },
    updateGeofence(id, patch) {
      write(KEYS.geofences, this.geofences().map((g) => (g.id === id ? { ...g, ...patch } : g)));
    },
    deleteGeofence(id) {
      write(KEYS.geofences, this.geofences().filter((g) => g.id !== id));
    },

    /* site content */
    content() {
      const c = read(KEYS.content, null);
      if (!c) return write(KEYS.content, defaultContent());
      return { ...defaultContent(), ...c };
    },
    saveContent(patch) {
      return write(KEYS.content, { ...this.content(), ...patch });
    },
  };

  seed();
  global.DB = DB;
})(window);
