#!/usr/bin/env python3
"""
摸鱼电玩城 · 构建产物验证

对任意 APK（本地自构建或已交付版本）做端到端校验：
  1. 签名指纹必须等于固定值（可覆盖安装的前提）
  2. 大厅卡片、头像、昵称、余额正常渲染
  3. 推币机算法分流正确：第 1 张=旧版 / 第 10 张电玩城=新版
  4. 新版权重抽盘抽样分布符合线上权威值
  5. 独立轻量页（摸鱼金/下班转盘/彩票/码头寻宝/打地鼠）可加载
  6. 无 JS 运行时报错

用法:
    python3 tools/verify-apk.py <apk 路径> [--apksigner <apksigner 路径>]

需要: pip install playwright && playwright install chromium（或指定系统 chromium）
"""
import argparse
import asyncio
import json
import os
import shutil
import subprocess
import sys
import tempfile
import zipfile
from urllib.parse import urlparse, unquote

EXPECT_SHA1 = "d74606e7058029f564ae74a7fdb4a3c1d225c8f0"
MIME = {
    ".html": "text/html", ".js": "application/javascript", ".css": "text/css",
    ".webp": "image/webp", ".png": "image/png", ".jpg": "image/jpeg",
    ".svg": "image/svg+xml", ".woff2": "font/woff2", ".json": "application/json",
    ".mp3": "audio/mpeg",
}
CHROMIUM = "/usr/bin/chromium"
ARGS = ["--no-sandbox", "--disable-dev-shm-usage", "--enable-unsafe-swiftshader"]

PASS, FAIL = "✅", "❌"
results = []


def check(name, ok, detail=""):
    results.append((name, ok, detail))
    print(f"{PASS if ok else FAIL} {name}" + (f"  —— {detail}" if detail else ""))
    return ok


def mime_of(path):
    for ext, t in MIME.items():
        if path.lower().endswith(ext):
            return t
    return "application/octet-stream"


def find_apksigner(explicit=None):
    if explicit:
        return explicit
    for base in (os.environ.get("ANDROID_HOME", ""), os.environ.get("ANDROID_SDK_ROOT", ""),
                 "/opt/android-sdk", "/root/Android/Sdk",
                 os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".android-sdk")):
        if not base:
            continue
        bt = os.path.join(base, "build-tools")
        if os.path.isdir(bt):
            for v in sorted(os.listdir(bt), reverse=True):
                cand = os.path.join(bt, v, "apksigner")
                if os.path.isfile(cand):
                    return cand
    return shutil.which("apksigner")


def verify_signature(apk, apksigner):
    if not apksigner:
        return check("签名指纹", False, "未找到 apksigner，跳过校验")
    out = subprocess.run([apksigner, "verify", "--print-certs", apk],
                         capture_output=True, text=True).stdout
    for line in out.splitlines():
        if "certificate SHA-1 digest" in line:
            sha1 = line.strip().split()[-1]
            return check("签名指纹固定", sha1.lower() == EXPECT_SHA1, sha1)
    return check("签名指纹固定", False, "未能读取签名信息")


async def run_browser(root):
    from playwright.async_api import async_playwright
    errors, failed = [], []

    async with async_playwright() as pw:
        browser = await pw.chromium.launch(executable_path=CHROMIUM, args=ARGS)
        page = await browser.new_page(viewport={"width": 412, "height": 915})
        page.on("pageerror", lambda e: errors.append(str(e)))

        async def handler(route):
            u = urlparse(route.request.url)
            if u.hostname != "game.local":
                await route.fulfill(status=200, content_type="text/plain", body="")
                return
            path = unquote(u.path or "/")
            if path in ("/", ""):
                path = "/index.html"
            fp = os.path.join(root, path.lstrip("/"))
            if os.path.isfile(fp):
                await route.fulfill(status=200, content_type=mime_of(path),
                                    body=open(fp, "rb").read())
            else:
                failed.append(path)
                await route.fulfill(status=404, content_type="text/plain", body="")

        await page.route("**/*", handler)

        # ---------- 1. 大厅渲染 ----------
        await page.goto("https://game.local/index.html", wait_until="domcontentloaded", timeout=60000)
        await page.wait_for_timeout(3000)
        await page.evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())")

        hall = await page.evaluate("""()=>{
          var cards=Array.from(document.querySelectorAll('.game-card')).map(c=>({
            title:(c.querySelector('h3')||{}).textContent||'',
            id:(c.id||''),
            btns:Array.from(c.querySelectorAll('.mode')).filter(b=>getComputedStyle(b).display!=='none')
                     .map(b=>b.id)
          }));
          var av=document.querySelector('#arcade-hall .player-badge img');
          return {cards:cards,
            avatarW:av?av.naturalWidth:0,
            name:(document.getElementById('player-name')||{}).textContent||'',
            bal:(document.getElementById('hall-balance')||{}).textContent||''};
        }""")
        check("大厅卡片数量=10", len(hall["cards"]) == 10, f"实际 {len(hall['cards'])} 张")
        print("   卡片：", " / ".join(c["title"] or c["id"] for c in hall["cards"]))
        check("头像渲染", hall["avatarW"] > 0, f"naturalWidth={hall['avatarW']}")
        check("昵称渲染", bool(hall["name"].strip()), repr(hall["name"]))
        check("余额渲染", bool(hall["bal"].strip()), repr(hall["bal"]))

        # ---------- 2. 算法分流 ----------
        # 第 10 张「电玩城」→ 新版权重抽盘
        await page.evaluate("()=>{localStorage.removeItem('moyu_pusher_algo');}")
        await page.evaluate("""()=>{
          var b=document.getElementById('arcadeEnter');
          if(b) b.click();
        }""")
        await page.wait_for_timeout(600)
        algo_after_arcade = await page.evaluate("()=>localStorage.getItem('moyu_pusher_algo')")
        check("第10张电玩城→新版算法", algo_after_arcade == "new", f"moyu_pusher_algo={algo_after_arcade}")

        # 第 1 张「推币机」→ 旧版权威算法
        # 注意：写入 'old' 的监听器会跳过合成点击(!ev.isTrusted)，必须用真实鼠标点击；
        # 按钮位于大厅页推币机卡片内(#instant / #saved)。
        await page.goto("https://game.local/index.html", wait_until="domcontentloaded", timeout=60000)
        await page.wait_for_timeout(2500)
        await page.evaluate("()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close())")
        await page.evaluate("()=>{localStorage.removeItem('moyu_pusher_algo');}")
        clicked = None
        for sel in ("#instant", "#saved"):
            try:
                await page.click(sel, timeout=8000, force=True)
                clicked = sel
                break
            except Exception:
                continue
        await page.wait_for_timeout(1200)
        algo_after_pusher = await page.evaluate("()=>localStorage.getItem('moyu_pusher_algo')")
        check("第1张推币机→旧版算法", algo_after_pusher == "old",
              f"moyu_pusher_algo={algo_after_pusher} (clicked={clicked})")

        # ---------- 3. 新版权重抽盘抽样 ----------
        await page.goto("https://game.local/index.html", wait_until="domcontentloaded", timeout=60000)
        await page.wait_for_timeout(2000)
        stat = await page.evaluate("""async()=>{
          localStorage.setItem('moyu_pusher_algo','new');
          var cnt={},N=3000,cells=0;
          for(var i=0;i<N;i++){
            localStorage.removeItem('moyu_w_jppts_v1');
            localStorage.removeItem('moyu_w_cool_v1');
            var r=await fetch('https://bz.api.cd2.cn/sbmyj/play/draw',{
              method:'POST',body:JSON.stringify({scores:[8,6,12,10,9,15,7,11]})});
            var j=await r.json();
            for(var g of j.grid){cnt[g]=(cnt[g]||0)+1;cells++}
          }
          return {N:N,cells:cells,cnt:cnt};
        }""")
        pct = {k: round(v * 100.0 / stat["cells"], 2) for k, v in stat["cnt"].items()}
        print("   抽样分布(%):", json.dumps(pct, ensure_ascii=False))
        ordinary = [v for k, v in pct.items() if v > 7 and k not in ("boss", "gold")]
        check("普通图案≈11%", all(9.0 <= v <= 13.0 for v in ordinary) if ordinary else False, str(ordinary))
        check("黄金鱼≈6.8%", any(5.0 <= v <= 8.5 for v in pct.values()), str(pct))

        # ---------- 4. 独立轻量页可加载 ----------
        for page_name in ("lite-gold.html", "lite-wheel.html", "lite-slots.html",
                          "lite-dock.html", "lite-mole.html"):
            t0 = asyncio.get_event_loop().time()
            resp = await page.goto(f"https://game.local/games/{page_name}",
                                   wait_until="domcontentloaded", timeout=60000)
            dt = asyncio.get_event_loop().time() - t0
            ok = resp is not None and resp.status == 200 and dt < 5
            check(f"轻量页 {page_name}", ok, f"{dt:.2f}s status={resp.status if resp else '?'}")

        # ---------- 5. 资源完整性 ----------
        real_fail = [p for p in failed if "guide-img" not in p]
        check("无缺失关键资源", len(real_fail) == 0, str(real_fail[:5]))
        check("无 JS 运行时报错", len(errors) == 0, str(errors[:3]))

        await browser.close()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("apk")
    ap.add_argument("--apksigner", default=None)
    args = ap.parse_args()

    apk = os.path.abspath(args.apk)
    if not os.path.isfile(apk):
        print(f"APK 不存在: {apk}", file=sys.stderr)
        return 2

    print(f"=== 验证产物: {apk} ({os.path.getsize(apk)} 字节) ===")
    verify_signature(apk, find_apksigner(args.apksigner))

    tmp = tempfile.mkdtemp(prefix="moyu-verify-")
    try:
        with zipfile.ZipFile(apk) as z:
            names = [n for n in z.namelist() if n.startswith("assets/game/") and not n.endswith("/")]
            z.extractall(tmp, members=names)
        root = os.path.join(tmp, "assets", "game")
        print(f"=== 解包 {len(names)} 个网页资源 ===")
        asyncio.run(run_browser(root))
    finally:
        shutil.rmtree(tmp, ignore_errors=True)

    failed = [n for n, ok, _ in results if not ok]
    print("\n" + "=" * 52)
    print(f"通过 {len(results) - len(failed)}/{len(results)} 项")
    if failed:
        print("失败项：", ", ".join(failed))
    return 1 if failed else 0


if __name__ == "__main__":

    sys.exit(main())
