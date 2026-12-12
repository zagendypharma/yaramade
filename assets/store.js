/* طبقة البيانات — نسخة تجريبية محلية (localStorage) أو فايربيز بعد ربط المشروع */
(function () {
  var CFG = (window.YARA_CONFIG && window.YARA_CONFIG.firebase) || {};
  var LIVE = !!(CFG.projectId && CFG.apiKey);
  var SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
  var db = null, auth = null, storage = null;

  var DEFAULT_SETTINGS = {
    brandName: "صنع بحب",
    brandSub: "كروشيه دكتورة يارا",
    tagline: "كل قطعة بتتعمل بإيديا، وبحب.",
    heroText: "شنط كروشيه ومكرميه، كل واحدة بتتعمل لوحدها على مهلة، وبخيط بنختاره مع بعض.",
    story: "",
    whatsapp: "201029595563",
    whatsappUser: "doctor_jimmy1",
    vodafone: "",
    instapay: "",
    instapayName: ""
  };

  var DEMO_PRODUCTS = [
    { id: "p1", name: "شنطة كتف بحلقات خشب", desc: "شنطة كتف كروشيه بلون بيج، بحلقات خشب ومقبض مريح، بمقاس كبير.", images: ["assets/img/p1.jpg"], order: 1, active: true },
    { id: "p2", name: "شنطة صغيرة بحزام", desc: "شنطة صغيرة بلون كريمي، بحزام كتف رفيع وتقفيلة أمامية.", images: ["assets/img/p2.jpg"], order: 2, active: true },
    { id: "p3", name: "شنطة أطفال بشكل قطة", desc: "شنطة صغيرة للأطفال بلون سماوي، بتفاصيل وش قطة وأذنين.", images: ["assets/img/p3.jpg"], order: 3, active: true },
    { id: "p4", name: "شنطة كتف بتفاصيل ورود", desc: "شنطة كتف بلون بيج، بتفاصيل ورود زرقاء على الجنب.", images: ["assets/img/p4.jpg"], order: 4, active: true },
    { id: "p5", name: "شنطة كتف بلون طبيعي", desc: "شنطة كتف كروشيه بلون بيج طبيعي، بإكسسوار صغير على الوش.", images: ["assets/img/p5.jpg"], order: 5, active: true },
    { id: "p6", name: "شنطة كتف نبيتي", desc: "شنطة كتف بلون نبيتي، بتفصيلة على الوش وحزام كتف طويل.", images: ["assets/img/p6.jpg"], order: 6, active: true },
    { id: "p7", name: "شنطة دائرية", desc: "شنطة كتف دائرية بلون نبيتي غامق، بحزام كتف طويل.", images: ["assets/img/p7.jpg"], order: 7, active: true },
    { id: "p8", name: "شنطة كتف أخضر زيتي", desc: "شنطة كتف بلون أخضر زيتي، بحزام كتف وإكسسوار معدني.", images: ["assets/img/p8.jpg"], order: 8, active: true },
    { id: "p9", name: "شنطة كتف بألوان", desc: "شنطة كتف كروشيه بألوان أحمر وأصفر وكحلي، بحزام كتف طويل.", images: ["assets/img/p9.jpg"], order: 9, active: true },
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
      var SEED_V = "4";
      if (!localStorage.getItem("yara_products") || localStorage.getItem("yara_seed_v") !== SEED_V) {
        lsSet("yara_products", DEMO_PRODUCTS);
        lsSet("yara_seed_v", SEED_V);
      }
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
