/* 摸鱼小镇 · 离线站点资源访问凭据补丁 */
(function () {
  "use strict";

  var SHARE_CODE = new URLSearchParams(self.location.search).get("sharecode") || "";
  var ROOT_CODE = "";

  self.addEventListener("install", function () {
    self.skipWaiting();
  });

  self.addEventListener("activate", function (event) {
    event.waitUntil(self.clients.claim().then(function () {
      return self.clients.matchAll({ type: "window" }).then(function (list) {
        list.forEach(function (client) {
          client.postMessage({ type: "moyu:sharecode", code: SHARE_CODE });
        });
      });
    }));
  });

  self.addEventListener("message", function (event) {
    if (event.data && event.data.type === "moyu:sharecode") {
      ROOT_CODE = event.data.code || "";
    }
  });

  self.addEventListener("fetch", function (event) {
    var req = event.request;
    if (req.mode === "navigate") return;
    var u;
    try { u = new URL(req.url); } catch (e) { return; }
    if (u.origin !== self.location.origin) return;

    var code = SHARE_CODE || ROOT_CODE || "";
    if (!code) {
      try { code = new URL(self.registration.scope).searchParams.get("sharecode") || ""; } catch (e) {}
    }
    if (!code) return;

    var changed = false;
    if (!u.searchParams.has("sharecode")) {
      u.searchParams.set("sharecode", code);
      changed = true;
    }
    if (!changed && req.credentials === "omit") {
      changed = true;
    }
    if (!changed) return;

    var init = {
      method: req.method,
      headers: req.headers,
      credentials: "include",
      redirect: req.redirect,
      cache: req.cache,
      integrity: req.integrity,
      keepalive: req.keepalive,
      referrer: req.referrer,
      referrerPolicy: req.referrerPolicy
    };
    if (req.method !== "GET" && req.method !== "HEAD") init.body = req.body;
    try {
      event.respondWith(fetch(new Request(u.href, init)));
    } catch (e) {}
  });
})();
