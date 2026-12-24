// Registers the service worker. The "Install app" popup lives in install.js.
(function () {
  if ("serviceWorker" in navigator && location.hostname !== "appassets.androidplatform.net") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    });
  }
})();
