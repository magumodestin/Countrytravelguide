(function () {
  var ua = navigator.userAgent || "";
  var conn =
    navigator.connection ||
    navigator.mozConnection ||
    navigator.webkitConnection ||
    {};
  var slow = conn.saveData || /(^|-)2g$/.test(conn.effectiveType || "");
  var v = document.createElement("video");
  var canPlay = !!(v.canPlayType && v.canPlayType("video/mp4"));
  if (/Opera Mini/i.test(ua) || slow || !canPlay) return;
  v.id = "bg-video";
  v.muted = true;
  v.autoplay = true;
  v.loop = true;
  v.playsInline = true;
  v.setAttribute("muted", "");
  v.setAttribute("playsinline", "");
  v.preload = "auto";
  v.innerHTML = '<source src="vid/coverrtropical.mp4?v=2" type="video/mp4">';
  v.addEventListener(
    "error",
    function () {
      v.style.display = "none";
    },
    true,
  );
  var me = document.currentScript;
  me.parentNode.insertBefore(v, me);
  if (v.play) {
    var pr = v.play();
    if (pr && pr.catch) pr.catch(function () {});
  }
})();
