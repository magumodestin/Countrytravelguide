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
  // Limit: 100 MB in total. New photos are kept sharp (longest side 1280 px). When the limit is reached, the photos you
  // opened longest ago are first shrunk to small copies (480 px) so they are still remembered; only if that is not enough
  // are the oldest removed. A shrunk photo is made sharp again the next time you view it with internet.
  var store = (function () {
    var MAX_BYTES = 100 * 1024 * 1024, MAX_SIDE = 1280, QUALITY = 0.72, SMALL_SIDE = 480, SMALL_Q = 0.6;
    var dbp = null, queue = [], active = 0, onChange = function () {};

    function db() {
      if (dbp) return dbp;
      dbp = new Promise(function (res, rej) {
        var r = indexedDB.open("wtg-photos", 2);
        r.onupgradeneeded = function () {
          var d = r.result;
          // version 1 kept full-size copies (hundreds of MB): remove them to free the space
          if (d.objectStoreNames.contains("img")) d.deleteObjectStore("img");
          if (d.objectStoreNames.contains("meta")) d.deleteObjectStore("meta");
          d.createObjectStore("img"); // address -> picture
          d.createObjectStore("meta", { keyPath: "u" }); // {u, size, t = last used, q = 1 when shrunk}
        };
        r.onsuccess = function () { res(r.result); };
        r.onerror = function () { rej(r.error); };
      });
      return dbp;
    }
    function tx(mode, fn) {
      return db().then(function (d) {
        return new Promise(function (res, rej) {
          var t = d.transaction(["img", "meta"], mode);
          var out = fn(t.objectStore("img"), t.objectStore("meta"));
          t.oncomplete = function () { res(out && "result" in out ? out.result : out); };
          t.onerror = t.onabort = function () { rej(t.error); };
        });
      });
    }
    function getMeta(u) { return tx("readonly", function (i, m) { return m.get(u); }); }
    function list() { return tx("readonly", function (i, m) { return m.getAll(); }); }
    function put(u, blob, q, t) {
      return tx("readwrite", function (i, m) { i.put(blob, u); return m.put({ u: u, size: blob.size, t: t || Date.now(), q: q ? 1 : 0 }); });
    }
    function get(u) {
      return tx("readonly", function (i) { return i.get(u); }).then(function (blob) {
        if (blob) getMeta(u).then(function (m) { if (m) return tx("readwrite", function (i, mm) { m.t = Date.now(); return mm.put(m); }); }).catch(function () {});
        return blob;
      });
    }
    function clear() { return tx("readwrite", function (i, m) { i.clear(); return m.clear(); }); }
    function sum(all) { return all.reduce(function (s, x) { return s + x.size; }, 0); }
    function stats() {
      return list().then(function (all) {
        return { count: all.length, small: all.filter(function (x) { return x.q === 1; }).length, bytes: sum(all), max: MAX_BYTES };
      });
    }
    // Re-draw a picture at a smaller size. Keeps the original if the new one is not smaller.
    function resize(blob, side, quality) {
      return new Promise(function (res) {
        var url = URL.createObjectURL(blob), im = new Image();
        function done(b) { URL.revokeObjectURL(url); res(b); }
        im.onload = function () {
          try {
            var k = Math.min(1, side / Math.max(im.naturalWidth, im.naturalHeight));
            var c = document.createElement("canvas");
            c.width = Math.max(1, Math.round(im.naturalWidth * k));
            c.height = Math.max(1, Math.round(im.naturalHeight * k));
            c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
            c.toBlob(function (b) { done(b && b.size && b.size < blob.size ? b : blob); }, "image/jpeg", quality);
          } catch (e) { done(blob); }
        };
        im.onerror = function () { done(blob); };
        im.src = url;
      });
    }
    function shrinkNew(blob) { return blob.size < 90 * 1024 ? Promise.resolve(blob) : resize(blob, MAX_SIDE, QUALITY); }

    // Over the limit: shrink the least recently used sharp photos first, then remove the oldest if still too big.
    function makeRoom() {
      return list().then(function (all) {
        var total = sum(all);
        if (total <= MAX_BYTES) return;
        var target = MAX_BYTES * 0.85;
        var sharp = all.filter(function (x) { return x.q !== 1; }).sort(function (a, b) { return a.t - b.t; });
        var i = 0;
        function next() {
          if (total <= target || i >= sharp.length) return Promise.resolve();
          var x = sharp[i++];
          return tx("readonly", function (im) { return im.get(x.u); }).then(function (blob) {
            if (!blob) return;
            return resize(blob, SMALL_SIDE, SMALL_Q).then(function (sm) {
              total -= x.size - sm.size;
              return put(x.u, sm, 1, x.t); // keeps its place in the "last used" order
            });
          }).catch(function () {}).then(next);
        }
        return next().then(function () {
          if (total <= target) return;
          return list().then(function (rest) {
            rest.sort(function (a, b) { return a.t - b.t; });
            var drop = [], tot = sum(rest);
            for (var k = 0; k < rest.length && tot > target; k++) { drop.push(rest[k].u); tot -= rest[k].size; }
            return tx("readwrite", function (im, m) { drop.forEach(function (u) { im.delete(u); m.delete(u); }); });
          });
        });
      });
    }
    function pump() {
      while (active < 2 && queue.length) {
        (function (u) {
          active++;
          getMeta(u).then(function (meta) {
            if (meta && meta.q !== 1) return; // already saved sharp
            // new photo, or a shrunk one that is being viewed again: save it sharp
            return fetch(u, { mode: "cors", credentials: "omit", cache: "no-store" }).then(function (r) {
              if (!r.ok) throw new Error(r.status);
              return r.blob();
            }).then(shrinkNew).then(function (b) { if (b && b.size) return put(u, b, 0); });
          }).catch(function () {}).then(function () {
            active--;
            if (!queue.length && !active) makeRoom().catch(function () {}).then(function () { onChange(); });
            pump();
          });
        })(queue.shift());
      }
    }
    return {
      save: function (u) { queue.push(u); pump(); },
      get: get, stats: stats, clear: clear,
      onChange: function (fn) { onChange = fn; },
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
      if (HAS_SW) add(img.dataset && img.dataset.full); // website: also keep the full-screen picture (the app keeps one copy)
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

  // ---------- storage line (app only) ----------
  if (!HAS_SW) {
    var line = null;
    var mb = function (n) { return n < 10485760 ? (n / 1048576).toFixed(1) : Math.round(n / 1048576); };
    var render = function () {
      if (!line) return;
      store.stats().then(function (s) {
        line.firstChild.nodeValue = "Offline photos saved: " + s.count + (s.small ? " (" + s.small + " small)" : "") + ", " + mb(s.bytes) + " MB of " + mb(s.max) + " MB ";
      }).catch(function () {});
    };
    var build = function () {
      line = document.createElement("div");
      line.style.cssText = "margin:18px auto 26px;text-align:center;font:12px sans-serif;color:#fff;text-shadow:0 1px 3px rgba(0,0,0,.9);opacity:.9;";
      line.appendChild(document.createTextNode("Offline photos saved: ... "));
      var b = document.createElement("button");
      b.type = "button"; b.textContent = "Clear";
      b.style.cssText = "font:12px sans-serif;margin-left:6px;padding:3px 10px;border-radius:12px;border:1px solid rgba(255,255,255,.7);background:rgba(0,0,0,.45);color:#fff;";
      b.addEventListener("click", function () { store.clear().then(render).catch(function () {}); });
      line.appendChild(b);
      document.body.appendChild(line);
      render();
    };
    var t0 = null;
    store.onChange(function () { clearTimeout(t0); t0 = setTimeout(render, 500); });
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", build); else build();
  }

  window.addEventListener("load", schedule);
  // Back online after a failed attempt: try everything again (already saved pictures are skipped).
  window.addEventListener("online", function () { seen = Object.create(null); schedule(); });
})();
