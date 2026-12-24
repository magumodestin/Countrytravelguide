// "Download app" popup: Android .apk is available, iPhone and Windows are "Coming soon".
// Set window.APP_INSTALL = { name: "...", apk: "file.apk" } before loading this file.
(function () {
  var cfg = window.APP_INSTALL || {};
  var NAME = cfg.name || "App";
  var APK = cfg.apk || "app.apk";
  var deferred = null;
  var modal, webBtn, apkRow, apkBadge;

  // Hide the "Install app" button when the app is already running as an installed app / APK.
  var standalone =
    (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
    document.referrer.indexOf("android-app://") === 0 ||
    navigator.standalone === true;

  var ICON_ANDROID =
    '<svg viewBox="0 0 24 24" width="26" height="26" fill="#fff" aria-hidden="true"><path d="M6 18c0 .55.45 1 1 1h1v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h2v3.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5V19h1c.55 0 1-.45 1-1V8H6v10zM3.5 8C2.67 8 2 8.67 2 9.5v7c0 .83.67 1.5 1.5 1.5S5 17.33 5 16.5v-7C5 8.67 4.33 8 3.5 8zm17 0c-.83 0-1.5.67-1.5 1.5v7c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5v-7c0-.83-.67-1.5-1.5-1.5zM15.53 2.16l1.3-1.3a.5.5 0 0 0-.7-.7l-1.48 1.48A5.98 5.98 0 0 0 12 1c-.96 0-1.86.23-2.66.64L7.85.16a.5.5 0 0 0-.7.7l1.31 1.31A5.97 5.97 0 0 0 6 7h12c0-1.99-.97-3.75-2.47-4.84zM10 5H9V4h1v1zm5 0h-1V4h1v1z"/></svg>';
  var ICON_PHONE =
    '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18h2"/></svg>';
  var ICON_WINDOWS =
    '<svg viewBox="0 0 24 24" width="22" height="22" fill="#fff" aria-hidden="true"><path d="M3 5.5l7.5-1v7H3zM11.5 4.4L21 3v8.5h-9.5zM3 12.5h7.5v7L3 18.5zM11.5 12.5H21V21l-9.5-1.4z"/></svg>';

  function el(html) {
    var d = document.createElement("div");
    d.innerHTML = html.trim();
    return d.firstChild;
  }

  function build() {
    modal = el(
      '<div class="ai-backdrop" id="aiBackdrop" hidden>' +
        '<div class="ai-box" role="dialog" aria-modal="true" aria-labelledby="aiTitle">' +
        '<div class="ai-head"><h2 id="aiTitle">Download ' + NAME + '</h2>' +
        '<button class="ai-close" id="aiClose" aria-label="Close">&times;</button></div>' +
        '<div class="ai-body"><p class="ai-lead">Choose your device:</p>' +
        '<a class="ai-row" id="aiApk" href="' + APK + '" download>' +
        '<span class="ai-ico ai-android">' + ICON_ANDROID + '</span>' +
        '<span class="ai-txt"><b>Android</b><small>Download .apk</small></span>' +
        '<span class="ai-badge ai-ok" id="aiApkBadge">Available</span></a>' +
        '<div class="ai-row ai-off"><span class="ai-ico ai-ios">' + ICON_PHONE + '</span>' +
        '<span class="ai-txt"><b>iPhone (iOS)</b><small>App Store</small></span>' +
        '<span class="ai-badge">Coming soon</span></div>' +
        '<div class="ai-row ai-off"><span class="ai-ico ai-win">' + ICON_WINDOWS + '</span>' +
        '<span class="ai-txt"><b>Windows</b><small>Download .exe</small></span>' +
        '<span class="ai-badge">Coming soon</span></div>' +
        '<button class="ai-web" id="aiWeb" hidden>Or install as a web app from this browser</button>' +
        '<p class="ai-note">After downloading the .apk, open it and allow &quot;Install from this source&quot; if your phone asks.</p>' +
        '</div></div></div>'
    );
    document.body.appendChild(modal);
    apkRow = modal.querySelector("#aiApk");
    apkBadge = modal.querySelector("#aiApkBadge");
    webBtn = modal.querySelector("#aiWeb");
    modal.querySelector("#aiClose").addEventListener("click", close);
    modal.addEventListener("click", function (e) { if (e.target === modal) close(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") close(); });
    webBtn.addEventListener("click", function () {
      if (!deferred) return;
      deferred.prompt();
      deferred.userChoice.then(function () { deferred = null; webBtn.hidden = true; });
    });
    if (deferred) webBtn.hidden = false;
  }

  // The .apk is uploaded, so Android always shows "Available".
  function checkApk() {}

  function open(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (!modal) build();
    modal.hidden = false;
    document.documentElement.classList.add("ai-lock");
    checkApk();
  }
  function close() {
    if (modal) modal.hidden = true;
    document.documentElement.classList.remove("ai-lock");
  }

  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault();
    deferred = e;
    if (webBtn) webBtn.hidden = false;
  });

  window.openInstallModal = open;
  window.installApp = open; // Weather's button calls installApp()
  document.addEventListener("DOMContentLoaded", function () {
    var b = document.getElementById("installBtn");
    if (!b) return;
    if (standalone) {
      // Already running as the installed app / APK: no need to show the install button.
      b.style.display = "none";
      return;
    }
    if (!b.getAttribute("onclick")) b.addEventListener("click", open);
  });
})();
