/* 摸鱼小镇 · 离线适配层：本地存档 + 零外网请求 + 无公告/无加载弹窗 */
(function () {
  "use strict";

  var SHARE_CODE = "";
  try { SHARE_CODE = new URLSearchParams(location.search).get("sharecode") || ""; } catch (e) {}

  function withCode(raw) {
    if (!SHARE_CODE || typeof raw !== "string") return raw;
    if (!raw || /^(?:data:|blob:|javascript:|#|mailto:)/i.test(raw)) return raw;
    try {
      var u = new URL(raw, location.href);
      if (u.origin !== location.origin) return raw;
      if (u.searchParams.has("sharecode")) return raw;
      u.searchParams.set("sharecode", SHARE_CODE);
      return u.href;
    } catch (e) { return raw; }
  }

  try {
    localStorage.setItem("moyu:hall-tour:2:guest", "1");
    localStorage.setItem("moyu:hall-tour:2:wallet/" + "a".repeat(24), "1");
  } catch (e) {}

  var ACCOUNT = "a".repeat(64);
  var SLOT = "b".repeat(32);
  var ITEMS_KEY = "moyu_offline_items_v1";

  function defaultItems() {
    return {
      moyu_solo_v1: JSON.stringify({
        v: 2, slot: SLOT, revision: 1, balance: 500000, spent: 0,
        mini: 498900, rewardClaimed: true, accessGranted: true
      })
    };
  }
  function loadItems() {
    try {
      var raw = localStorage.getItem(ITEMS_KEY);
      var obj = raw ? JSON.parse(raw) : null;
      if (obj && typeof obj === "object" && obj.moyu_solo_v1) return obj;
    } catch (e) {}
    var d = defaultItems();
    try { localStorage.setItem(ITEMS_KEY, JSON.stringify(d)); } catch (e) {}
    return d;
  }
  function saveItems(items) {
    try { localStorage.setItem(ITEMS_KEY, JSON.stringify(items)); } catch (e) {}
  }

  function localStore(prefix) {
    function key(k) { return prefix + ":" + k; }
    return {
      get: async function (payload) {
        var out = {};
        for (var k of (payload && payload.keys) || []) {
          try {
            var raw = localStorage.getItem(key(k));
            if (raw !== null) out[k] = JSON.parse(raw);
          } catch (e) {}
        }
        return out;
      },
      set: async function (payload) {
        var items = (payload && payload.items) || {};
        for (var k of Object.keys(items)) {
          try { localStorage.setItem(key(k), JSON.stringify(items[k])); } catch (e) {}
        }
        return {};
      },
      remove: async function (payload) {
        for (var k of (payload && payload.keys) || []) {
          try { localStorage.removeItem(key(k)); } catch (e) {}
        }
        return {};
      }
    };
  }

  var nativeFetch = window.fetch ? window.fetch.bind(window) : null;
  window.fetch = function (input, init) {
    var url = "";
    try {
      url = typeof input === "string" ? input : (input && input.url) || String(input);
    } catch (e) {}
    if (/^https?:\/\//i.test(url)) {
      var json = {};
      try { json = JSON.parse((init && init.body) || "{}") || {}; } catch (e) {}
      var ok = function (data) {
        return Promise.resolve(new Response(JSON.stringify(data), {
          status: 200, headers: { "Content-Type": "application/json" }
        }));
      };
      if (url.indexOf("/play/notice") !== -1) return ok({ notices: [] });
      if (url.indexOf("/play/session") !== -1) {
        return ok({ session: "offline" + "0".repeat(36), expiresAt: Date.now() + 3600000 });
      }
      if (url.indexOf("/play/wallet/entry") !== -1) {
        return ok({ game: json.game, unlocked: true, followExempt: true });
      }
      if (url.indexOf("/play/wallet/open") !== -1) {
        var native = window.__offlineNative;
        var opening = native ? native.makeOpeningSave() : null;
        return ok({ seat: native ? native.seat : "c".repeat(32), opening: opening, payroll: false, cabinetVersion: 1, frontVersion: 1 });
      }
      if (url.indexOf("/play/wallet/draw") !== -1 || url.indexOf("/play/wallet/bonus") !== -1 ||
          url.indexOf("/play/wallet/fruit") !== -1 || url.indexOf("/play/wallet/trial-pool") !== -1) {
        var ep = url.split("/play/wallet/")[1].split("?")[0];
        return window.__offlineNative ? window.__offlineNative.rpc(ep, json) : ok({});
      }
      if (url.indexOf("/play/wallet/claim-payroll") !== -1) return ok({ coins: 0 });
      if (url.indexOf("/play/wallet/lock") !== -1) {
        return ok({ cabinetVersion: 1, frontVersion: 1, serverNow: Date.now() });
      }
      if (url.indexOf("/play/wallet/admit") !== -1) {
        return ok({ game: json.game, unlocked: true, changed: false });
      }
      if (url.indexOf("/play/wallet/read") !== -1) {
        return ok({
          account: ACCOUNT,
          items: loadItems(),
          privateEntry: true,
          maskVersion: 1,
          tourVersion: 2,
          maskProfile: { nickname: "玩家", avatar: "mask:0" },
          hallProfile: { nickname: "玩家", avatar: "https://i0.hdslb.com/bfs/face/" + "a".repeat(32) + ".webp" }
        });
      }
      if (url.indexOf("/play/wallet/save") !== -1) {
        if (json.items && typeof json.items === "object") saveItems(json.items);
        return ok({ account: ACCOUNT, operation: json.operation, revision: (json.revision || 0) + 1 });
      }
      if (url.indexOf("/play/wallet/") !== -1 || url.indexOf("/play/public-pool") !== -1 ||
          url.indexOf("/play/wheel-pool") !== -1 || url.indexOf("/play/ranking") !== -1) {
        return ok({});
      }
      return Promise.resolve(new Response(JSON.stringify({ error: "offline" }), {
        status: 503,
        headers: { "Content-Type": "application/json", "X-Game-Reason": "maintenance" }
      }));
    }
    if (!nativeFetch) return Promise.reject(new TypeError("fetch unavailable"));
    var sameOrigin = false;
    try { sameOrigin = new URL(url, location.href).origin === location.origin; } catch (e) {}
    if (sameOrigin) {
      var nextInit = Object.assign({}, init || {}, { credentials: "include" });
      var coded = withCode(url);
      return nativeFetch(coded !== url ? coded : input, nextInit);
    }
    return nativeFetch(input, init);
  };

  function b64url(obj) {
    return btoa(unescape(encodeURIComponent(JSON.stringify(obj))))
      .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  var offlineToken = "offline." + b64url({ sub: "offline-player", exp: Math.floor(Date.now() / 1000) + 86400 }) + ".sig";
  var noopAsync = async function () { return {}; };
  var emptyList = async function () { return []; };

  window.toy = {
    isSupport: function () { return false; },
    getAbilities: async function () { return { abilities: [] }; },
    getToyId: function () { return "66018575907840"; },
    getIdentityToken: async function () {
      return { token: offlineToken, expiresAt: Date.now() + 3600000 };
    },
    getUserProfile: async function () { return { mid: 0, name: "玩家", face: "" }; },
    getAuthorProfile: async function () { return {}; },
    getAuthorVideos: emptyList,
    getAuthorRelation: async function () { return {}; },
    getVideoUserActions: async function () { return {}; },
    checkInputSafety: async function () { return { status: "ok", passed: true }; },
    reportAction: noopAsync,
    navigate: noopAsync,
    submitScore: noopAsync,
    getAnnualReport: async function () { return { status: "unsupported" }; },
    getChargeUnlock: async function () { return { unlocked: false }; },
    canWatchBySeasonIds: async function () { return false; },
    requestCamera: noopAsync,
    requestMicrophone: noopAsync,
    stopMedia: noopAsync,
    onContainerChange: function () { return function () {}; },
    getContainerState: async function () { return { mode: "normal" }; },
    setContainerMode: noopAsync,
    onPlayerChange: function () { return function () {}; },
    getPlayerState: async function () { return { state: "idle" }; },
    setPlayerState: noopAsync,
    onPageClose: function () { return function () {}; },
    storage: localStore("moyu_offline_storage"),
    sharedStorage: localStore("moyu_offline_shared"),
    rank: {
      submit: noopAsync, list: emptyList,
      info: async function () { return { total: 0, list: [] }; },
      my: async function () { return null; },
      clear: noopAsync
    },
    media: {
      start: noopAsync, pause: noopAsync, stop: noopAsync,
      getState: async function () { return { state: "idle" }; }
    },
    inputSafety: { check: async function () { return { status: "ok", passed: true }; } },
    llm: { chat: async function () { return { status: "unavailable" }; } },
    chargeUnlockWatcher: { watch: function () { return function () {}; } }
  };

  if (SHARE_CODE) {
    var protoAttrs = [
      [window.HTMLImageElement, ["src"]],
      [window.HTMLScriptElement, ["src"]],
      [window.HTMLLinkElement, ["href"]],
      [window.HTMLAudioElement, ["src"]],
      [window.HTMLVideoElement, ["src"]],
      [window.HTMLSourceElement, ["src"]],
      [window.HTMLIFrameElement, ["src"]]
    ];
    protoAttrs.forEach(function (pair) {
      if (!pair[0] || !pair[0].prototype) return;
      pair[1].forEach(function (attr) {
        var desc = Object.getOwnPropertyDescriptor(pair[0].prototype, attr);
        if (!desc || !desc.set) return;
        Object.defineProperty(pair[0].prototype, attr, {
          configurable: true,
          enumerable: desc.enumerable,
          get: desc.get,
          set: function (v) { return desc.set.call(this, withCode(v)); }
        });
      });
    });
    var origSetAttribute = Element.prototype.setAttribute;
    Element.prototype.setAttribute = function (name, value) {
      if ((name === "src" || name === "href") && value != null) value = withCode(value);
      return origSetAttribute.call(this, name, value);
    };
    if ("serviceWorker" in navigator) {
      try {
        navigator.serviceWorker.register("./sw.js?sharecode=" + encodeURIComponent(SHARE_CODE), { scope: "./" })
          .catch(function () {});
      } catch (e) {}
    }
  }
})();
