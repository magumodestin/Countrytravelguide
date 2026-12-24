/* Saves every photo the app shows (slider, destination photos, Victoria Falls, flags) AND the
   full-screen version used when you tap a photo, so they open offline in the website and the APK.
   The service worker (sw.js) does the saving; this file only tells it which pictures to keep. */
(function () {
  // Inside the Android app (or any browser without service workers) the pictures are kept on the phone
  // in IndexedDB instead, and put back whenever a picture cannot load because there is no internet.
  var IN_APP = location.hostname === "appassets.androidplatform.net" || location.protocol === "file:";
  var HAS_SW = "serviceWorker" in navigator && !IN_APP;
  if (!HAS_SW && !window.indexedDB) return;

  // ---------- app store (IndexedDB) ----------
  var store = (function () {
    var dbp = null, queue = [], active = 0, MAX_PHOTOS = 1500;
    function db() {
      if (dbp) return dbp;
      dbp = new Promise(function (res, rej) {
        var r = indexedDB.open("wtg-photos", 1);
        r.onupgradeneeded = function () { r.result.createObjectStore("img"); };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error); };
      });
      return dbp;
    }
    function req(mode, fn) {
      return db().then(function (d) {
        return new Promise(function (res, rej) {
          var tx = d.transaction("img", mode), rq = fn(tx.objectStore("img"));
          tx.oncomplete = function () { res(rq && rq.result); };
          tx.onerror = tx.onabort = function () { rej(tx.error); };
        });
      });
    }
    function has(u) { return req("readonly", function (s) { return s.count(u); }).then(function (n) { return n > 0; }); }
    function get(u) { return req("readonly", function (s) { return s.get(u); }); }
    function put(u, blob) { return req("readwrite", function (s) { return s.put(blob, u); }); }
    function trim() {
      return req("readonly", function (s) { return s.getAllKeys(); }).then(function (keys) {
        if (keys.length <= MAX_PHOTOS) return;
        return req("readwrite", function (s) { keys.slice(0, keys.length - MAX_PHOTOS).forEach(function (k) { s.delete(k); }); });
      });
    }
    function pump() {
      while (active < 2 && queue.length) {
        (function (u) {
          active++;
          has(u).then(function (yes) {
            if (yes) return;
            return fetch(u, { mode: "cors", credentials: "omit" }).then(function (r) {
              if (!r.ok) throw new Error(r.status);
              return r.blob();
            }).then(function (b) { if (b && b.size) return put(u, b); });
          }).catch(function () {}).then(function () { active--; if (!queue.length && !active) trim().catch(function () {}); pump(); });
        })(queue.shift());
      }
    }
    return {
      save: function (u) { queue.push(u); pump(); },
      get: get,
    };
  })();

  // A picture that cannot load (no internet): show the copy saved on the phone instead.
  function restore(img) {
    var u = img.currentSrc || img.src;
    if (!u || !/^https?:/i.test(u) || u.indexOf(location.origin) === 0) return;
    img._wtgTried = img._wtgTried || {};
    if (img._wtgTried[u]) return;
    img._wtgTried[u] = 1;
    store.get(u).then(function (blob) {
      if (blob && blob.size) img.src = URL.createObjectURL(blob);
    }).catch(function () {});
  }
  if (!HAS_SW) {
    document.addEventListener("error", function (e) {
      if (e.target && e.target.tagName === "IMG") restore(e.target);
    }, true);
    window.addEventListener("load", function () {
      if (navigator.onLine === false) {
        Array.prototype.forEach.call(document.images, function (img) { if (img.complete && !img.naturalWidth) restore(img); });
      }
    });
  }

  var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection || {};
  var seen = Object.create(null);
  var batch = [];
  var timer = null;

  function add(u) {
    if (!u || typeof u !== "string") return;
    if (!/^https?:/i.test(u) || seen[u]) return;
    seen[u] = 1;
    batch.push(u);
  }

  function scan() {
    var imgs = document.querySelectorAll(
      ".image-container img, .vf-slide img, .cp-img img, .cp-flag, .flag-img, img[src*='flagcdn.com']"
    );
    for (var i = 0; i < imgs.length; i++) {
      var img = imgs[i];
      add(img.dataset && img.dataset.full); // the big picture shown in full-screen view
      add(img.currentSrc || img.src); // the picture shown on the page
    }
  }

  function flush() {
    timer = null;
    scan();
    if (!batch.length) return;
    if (conn.saveData) { batch = []; return; } // respect Data Saver
    var urls = batch.splice(0, batch.length);
    if (!HAS_SW) { urls.forEach(store.save); return; }
    navigator.serviceWorker.ready
      .then(function (reg) {
        var worker = navigator.serviceWorker.controller || reg.active;
        if (worker) worker.postMessage({ type: "CACHE_IMAGES", urls: urls });
      })
      .catch(function () {});
  }

  function schedule() {
    if (timer) return;
    timer = setTimeout(flush, 1200);
  }

  function hasImage(node) {
    return node && node.nodeType === 1 && (node.tagName === "IMG" || (node.querySelector && node.querySelector("img")));
  }

  new MutationObserver(function (muts) {
    for (var i = 0; i < muts.length; i++) {
      var m = muts[i];
      if (m.type === "attributes") { schedule(); return; }
      for (var j = 0; j < m.addedNodes.length; j++) {
        if (hasImage(m.addedNodes[j])) { schedule(); return; }
      }
    }
  }).observe(document.documentElement, {
    childList: true,
    subtree: true,
    attributes: true,
    attributeFilter: ["src", "data-full"],
  });

  window.addEventListener("load", schedule);
  // Back online after a failed attempt: try everything again (already saved pictures are skipped).
  window.addEventListener("online", function () { seen = Object.create(null); schedule(); });
})();
