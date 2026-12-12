/* طبقة البيانات — نسخة تجريبية محلية (localStorage) أو فايربيز بعد ربط المشروع */
(function () {
  var CFG = (window.YARA_CONFIG && window.YARA_CONFIG.firebase) || {};
  var LIVE = !!(CFG.projectId && CFG.apiKey);
  var SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
  var db = null, auth = null, storage = null;

  var DEFAULT_SETTINGS = {
    brandName: "صنع بحب",
    brandSub: "كروشيه دكتورة يارا",
    tagline: "كل قطعة بتتعمل بإيد، وبحب.",
    heroText: "شنط كروشيه ومكرميه، قطعة واحدة من كل موديل، بتتعمل على مهلة وبخيط مختار.",
    story: "",
    whatsapp: "201029595563",
    whatsappUser: "doctor_jimmy1",
    vodafone: "",
    instapay: "",
    instapayName: ""
  };

  var DEMO_PRODUCTS = [
    { id: "p1", name: "شنطة كتف كروشيه", desc: "خيط قطن طبيعي، تقفيلة يدوية، وحجم مناسب للخروج اليومي. بتتعمل على مهلة أسبوع.", images: ["assets/img/p1-a.svg", "assets/img/p1-b.svg"], order: 1, active: true, demo: true },
    { id: "p2", name: "كلاتش يد", desc: "قطعة صغيرة بس مشغولة بالتفصيل، مناسبة للمناسبات وللخروج الخفيف.", images: ["assets/img/p2-a.svg"], order: 2, active: true, demo: true },
    { id: "p3", name: "مفرش مكرميه", desc: "مكرميه بالخيط القطن، بيتعمل بالمقاس اللي تحتاجه.", images: ["assets/img/p3-a.svg"], order: 3, active: true, demo: true },
    { id: "p4", name: "شنطة أطفال", desc: "مقاس صغير وألوان هادية، وخيط ناعم مناسب للأطفال.", images: ["assets/img/p4-a.svg"], order: 4, active: true, demo: true },
    { id: "p5", name: "شال كروشيه", desc: "شال خفيف بغزل ناعم، بيتعمل بلون من اختيارك.", images: ["assets/img/p5-a.svg"], order: 5, active: true, demo: true },
    { id: "p6", name: "ميدالية مفاتيح مكرميه", desc: "قطعة صغيرة بتتعمل كهدية، وبتتقفل بحلقة معدنية.", images: ["assets/img/p6-a.svg"], order: 6, active: true, demo: true }
  ];

  function lsGet(k, d) {
    try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; }
  }
  function lsSet(k, v) { localStorage.setItem(k, JSON.stringify(v)); }

  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement("script");
      s.src = src; s.onload = res; s.onerror = rej;
      document.head.appendChild(s);
    });
  }

  var readyPromise = null;
  function ready() {
    if (readyPromise) return readyPromise;
    if (!LIVE) {
      if (!localStorage.getItem("yara_products")) lsSet("yara_products", DEMO_PRODUCTS);
      if (!localStorage.getItem("yara_settings")) lsSet("yara_settings", DEFAULT_SETTINGS);
      readyPromise = Promise.resolve();
      return readyPromise;
    }
    readyPromise = loadScript(SDK + "firebase-app-compat.js")
      .then(function () { return loadScript(SDK + "firebase-auth-compat.js"); })
      .then(function () { return loadScript(SDK + "firebase-firestore-compat.js"); })
      .then(function () { return loadScript(SDK + "firebase-storage-compat.js"); })
      .then(function () {
        firebase.initializeApp(CFG);
        db = firebase.firestore();
        auth = firebase.auth();
        storage = firebase.storage();
      });
    return readyPromise;
  }

  function uid() { return Math.random().toString(36).slice(2, 9); }
  function orderCode() {
    var s = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", o = "";
    for (var i = 0; i < 4; i++) o += s[Math.floor(Math.random() * s.length)];
    return "YB-" + o;
  }

  /* ---------------- products ---------------- */
  function getProducts() {
    return ready().then(function () {
      if (!LIVE) {
        return lsGet("yara_products", DEMO_PRODUCTS)
          .filter(function (p) { return p.active !== false; })
          .sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
      }
      return db.collection("products").orderBy("order").get().then(function (snap) {
        var out = [];
        snap.forEach(function (d) { var x = d.data(); x.id = d.id; if (x.active !== false) out.push(x); });
        return out;
      });
    });
  }

  function getAllProducts() {
    return ready().then(function () {
      if (!LIVE) return lsGet("yara_products", DEMO_PRODUCTS).sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
      return db.collection("products").orderBy("order").get().then(function (snap) {
        var out = []; snap.forEach(function (d) { var x = d.data(); x.id = d.id; out.push(x); }); return out;
      });
    });
  }

  function getProduct(id) {
    return ready().then(function () {
      if (!LIVE) {
        var list = lsGet("yara_products", DEMO_PRODUCTS);
        return list.filter(function (p) { return p.id === id; })[0] || null;
      }
      return db.collection("products").doc(id).get().then(function (d) {
        if (!d.exists) return null; var x = d.data(); x.id = d.id; return x;
      });
    });
  }

  function saveProduct(p) {
    return ready().then(function () {
      if (!LIVE) {
        var list = lsGet("yara_products", DEMO_PRODUCTS);
        if (p.id) {
          list = list.map(function (x) { return x.id === p.id ? Object.assign({}, x, p) : x; });
        } else {
          p.id = "p" + uid();
          p.order = list.length + 1;
          p.demo = false;
          list.push(p);
        }
        lsSet("yara_products", list);
        return p;
      }
      var ref = p.id ? db.collection("products").doc(p.id) : db.collection("products").doc();
      var data = { name: p.name, desc: p.desc, images: p.images || [], order: p.order || 0, active: p.active !== false, updatedAt: Date.now() };
      return ref.set(data, { merge: true }).then(function () { return Object.assign(data, { id: ref.id }); });
    });
  }

  function deleteProduct(id) {
    return ready().then(function () {
      if (!LIVE) {
        lsSet("yara_products", lsGet("yara_products", DEMO_PRODUCTS).filter(function (p) { return p.id !== id; }));
        return true;
      }
      return db.collection("products").doc(id).delete();
    });
  }

  /* ---------------- images ---------------- */
  function compress(file, maxW) {
    return new Promise(function (res) {
      var img = new Image(), fr = new FileReader();
      fr.onload = function () {
        img.onload = function () {
          var w = Math.min(maxW || 1100, img.width);
          var h = Math.round(img.height * (w / img.width));
          var c = document.createElement("canvas");
          c.width = w; c.height = h;
          c.getContext("2d").drawImage(img, 0, 0, w, h);
          res(c.toDataURL("image/jpeg", 0.82));
        };
        img.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  function uploadImage(file) {
    return ready().then(function () {
      if (!LIVE) return compress(file, 900);
      var name = "products/" + Date.now() + "-" + uid() + ".jpg";
      var ref = storage.ref().child(name);
      return ref.put(file, { contentType: file.type }).then(function () { return ref.getDownloadURL(); });
    });
  }

  /* ---------------- orders ---------------- */
  function createOrder(o) {
    return ready().then(function () {
      var order = Object.assign({}, o, {
        code: orderCode(),
        status: "new",
        createdAt: Date.now()
      });
      if (!LIVE) {
        var list = lsGet("yara_orders", []);
        order.id = "o" + uid();
        list.unshift(order);
        lsSet("yara_orders", list);
        return order;
      }
      return db.collection("orders").add(order).then(function (r) {
        order.id = r.id;
        return order;
      });
    });
  }

  function listOrders() {
    return ready().then(function () {
      if (!LIVE) return lsGet("yara_orders", []);
      return db.collection("orders").orderBy("createdAt", "desc").limit(200).get().then(function (snap) {
        var out = []; snap.forEach(function (d) { var x = d.data(); x.id = d.id; out.push(x); }); return out;
      });
    });
  }

  function setOrderStatus(id, status) {
    return ready().then(function () {
      if (!LIVE) {
        var list = lsGet("yara_orders", []).map(function (o) { return o.id === id ? Object.assign({}, o, { status: status }) : o; });
        lsSet("yara_orders", list);
        return true;
      }
      return db.collection("orders").doc(id).update({ status: status });
    });
  }

  /* ---------------- settings ---------------- */
  function getSettings() {
    return ready().then(function () {
      if (!LIVE) return Object.assign({}, DEFAULT_SETTINGS, lsGet("yara_settings", {}));
      return db.collection("settings").doc("brand").get().then(function (d) {
        return Object.assign({}, DEFAULT_SETTINGS, d.exists ? d.data() : {});
      });
    });
  }

  function saveSettings(s) {
    return ready().then(function () {
      if (!LIVE) { lsSet("yara_settings", s); return true; }
      return db.collection("settings").doc("brand").set(s, { merge: true });
    });
  }

  /* ---------------- auth ---------------- */
  function signIn(email, pass) {
    return ready().then(function () {
      if (!LIVE) { localStorage.setItem("yara_admin", "1"); return { email: email }; }
      return auth.signInWithEmailAndPassword(email, pass).then(function (c) { return c.user; });
    });
  }
  function signOut() {
    return ready().then(function () {
      if (!LIVE) { localStorage.removeItem("yara_admin"); return true; }
      return auth.signOut();
    });
  }
  function currentUser() {
    if (!LIVE) return localStorage.getItem("yara_admin") ? { email: "وضع تجريبي" } : null;
    return auth ? auth.currentUser : null;
  }
  function onAuth(cb) {
    ready().then(function () {
      if (!LIVE) { cb(currentUser()); return; }
      auth.onAuthStateChanged(function (u) { cb(u); });
    });
  }

  window.Store = {
    isLive: function () { return LIVE; },
    ready: ready,
    getProducts: getProducts,
    getAllProducts: getAllProducts,
    getProduct: getProduct,
    saveProduct: saveProduct,
    deleteProduct: deleteProduct,
    uploadImage: uploadImage,
    createOrder: createOrder,
    listOrders: listOrders,
    setOrderStatus: setOrderStatus,
    getSettings: getSettings,
    saveSettings: saveSettings,
    signIn: signIn,
    signOut: signOut,
    currentUser: currentUser,
    onAuth: onAuth
  };
})();
