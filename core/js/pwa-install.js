/* ==========================================================================
   FiqhPWA — تسجيل Service Worker ودعم تثبيت التطبيق (Android/Desktop/iOS)
   متوافق مع Modern Web Guidance: لا يعرض نوافذ مزعجة تلقائياً؛ يظهر زراً أنيقاً فقط.
   ========================================================================== */
(function () {
  "use strict";

  let deferredPrompt = null;
  const rootPrefix = (document.body && document.body.dataset && document.body.dataset.root) || "./";
  const swUrl = `${String(rootPrefix).replace(/\/+$/, "")}/sw.js`;

  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1")) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register(swUrl).catch(() => {});
    });
  }

  function isStandalone() {
    return (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches)
      || window.navigator.standalone === true;
  }

  function isIOS() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent || "")
      || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  }

  function updateInstallButtons() {
    const btns = document.querySelectorAll("[data-pwa-install]");
    const installed = isStandalone();
    btns.forEach((btn) => {
      if (installed) {
        btn.hidden = true;
      } else if (deferredPrompt || isIOS()) {
        btn.hidden = false;
      } else {
        btn.hidden = false;
      }
    });
  }

  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    updateInstallButtons();
  });

  window.addEventListener("appinstalled", () => {
    deferredPrompt = null;
    updateInstallButtons();
  });

  async function triggerInstall() {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      try { await deferredPrompt.userChoice; } catch {}
      deferredPrompt = null;
      updateInstallButtons();
      return;
    }
    const dlg = document.getElementById("pwaInstallDialog");
    if (dlg && typeof dlg.showModal === "function") {
      try { dlg.showModal(); } catch {}
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    updateInstallButtons();
    document.querySelectorAll("[data-pwa-install]").forEach((btn) => {
      btn.addEventListener("click", triggerInstall);
    });
  });

  window.FiqhPWA = { isStandalone, isIOS, triggerInstall };
})();
