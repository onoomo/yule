package com.example.moyuneo

import android.annotation.SuppressLint
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.PowerManager
import android.util.Log
import android.view.KeyEvent
import android.view.ViewGroup
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.ConsoleMessage
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import com.example.moyuneo.util.EdgeToEdgeHelper
import java.io.ByteArrayInputStream
import java.io.InputStream
import java.net.HttpURLConnection
import java.net.URL

/**
 * 摸鱼电玩城 — 本地离线版宿主 Activity。
 *
 * 用系统 WebView 承载 assets/game 里的 H5 游戏（Three.js + Rapier WebAssembly）。
 * 通过 shouldInterceptRequest 将虚拟域名 https://game.local/ 映射到 assets，
 * 使 ES module / 动态 import 在正常的 https 源下加载，规避 file:// 的 CORS 限制。
 */
class MainActivity : ComponentActivity() {

    private lateinit var webView: WebView
    private val gameHost = "game.local"
    private val gameBase = "https://$gameHost/"
    private var lastBackTime = 0L

    // ---- AI API 域名白名单：JS 通过 AndroidBridge.allowHost 注册后放行（其余外网仍拦截） ----
    private val allowedAiHosts = java.util.concurrent.CopyOnWriteArraySet<String>()

    /** 暴露给页面 JS 的桥：注册/注销摸鱼金 AI 交易员使用的 API 域名。 */
    inner class AiHostBridge {
        @android.webkit.JavascriptInterface
        fun allowHost(host: String?) {
            val h = host?.trim()?.lowercase() ?: return
            // 允许 localhost / 127.0.0.1 / 局域网 IP 等本地 AI 服务地址
            if (h.isNotEmpty() && !h.contains("/") && !h.contains(":")) allowedAiHosts.add(h)
        }

        @android.webkit.JavascriptInterface
        fun removeHost(host: String?) {
            val h = host?.trim()?.lowercase() ?: return
            allowedAiHosts.remove(h)
        }

        /**
         * 原生转发 AI 请求（OpenAI 兼容 chat/completions）。
         * WebView 拦截层拿不到 fetch 的 POST body，且外部 API 不返回 CORS 头时
         * fetch 会被静默拦截 —— 所以由原生 HttpURLConnection 代发，结果通过
         * evaluateJavascript 回调 window.__aiResp(id, err, body)。
         */
        @android.webkit.JavascriptInterface
        fun aiRequest(id: String, url: String, authKey: String, bodyJson: String) {
            Thread {
                val host = try { URL(url).host?.lowercase() } catch (e: Exception) { null }
                if (host == null || host !in allowedAiHosts) {
                    postAiResp(id, "\"host-not-allowed\"", null)
                    return@Thread
                }
                try {
                    var attempt = 0
                    var respCode = 0
                    var respText = ""
                    var respStream: java.io.InputStream? = null
                    // 429 限流自动退避重试：等 5s / 10s 再试，最多 3 次请求
                    while (true) {
                        val conn = URL(url).openConnection() as HttpURLConnection
                        conn.requestMethod = "POST"
                        conn.connectTimeout = 15000
                        conn.readTimeout = 90000
                        conn.doOutput = true
                        conn.setRequestProperty("Content-Type", "application/json")
                        conn.setRequestProperty("Accept", "application/json")
                        conn.setRequestProperty("User-Agent", "MoyuGame/1.0")
                        conn.setRequestProperty("Connection", "close")
                        if (authKey.isNotBlank()) conn.setRequestProperty("Authorization", "Bearer $authKey")
                        conn.setFixedLengthStreamingMode(bodyJson.toByteArray(Charsets.UTF_8).size)
                        conn.outputStream.use { it.write(bodyJson.toByteArray(Charsets.UTF_8)) }
                        respCode = conn.responseCode
                        respStream = if (respCode in 200..299) conn.inputStream else conn.errorStream ?: conn.inputStream
                        respText = respStream?.bufferedReader(Charsets.UTF_8)?.use { it.readText() } ?: ""
                        if (respCode != 429 || attempt >= 2) break
                        attempt++
                        try { conn.disconnect() } catch (_: Exception) {}
                        Thread.sleep(if (attempt == 1) 5000L else 10000L)
                    }
                    if (respCode !in 200..299) {
                        Log.w("MoyuGame", "AI http $respCode: ${respText.take(200)}")
                        postAiResp(id, "\"http-$respCode\"", respText.take(4000))
                    } else {
                        postAiResp(id, null, respText.take(200000))
                    }
                } catch (e: Exception) {
                    Log.w("MoyuGame", "AI request fail: ${e.message}")
                    postAiResp(id, "\"network-fail\"", null)
                }
            }.start()
        }

        /** AI 结果暂存：主通道。JS 侧通过 aiPoll(id) 主动拉取，
         *  避免 evaluateJavascript 注入主窗口而游戏跑在 iframe 里导致回调全部丢失。 */
        private val aiResults = java.util.concurrent.ConcurrentHashMap<String, Pair<String?, String>>()

        /** 把 AI 结果放入暂存并尝试注入（注入只是加速，轮询是兜底）。 */
        private fun postAiResp(id: String, err: String?, body: String?) {
            aiResults[id] = Pair(err, body ?: "")
            val arr = org.json.JSONArray()
            arr.put(id)
            arr.put(if (err == null) org.json.JSONObject.NULL else err)
            arr.put(body ?: "")
            val js = "(window.__aiResp||function(){}).apply(null," + arr.toString() + ")"
            runOnUiThread {
                try { webView.evaluateJavascript(js, null) }
                catch (e: Exception) { Log.w("MoyuGame", "AI resp inject fail: ${e.message}") }
            }
        }

        /** JS 轮询接口：返回 [err, body]（取走即删），无结果返回 null。 */
        @android.webkit.JavascriptInterface
        fun aiPoll(id: String): String? {
            val r = aiResults.remove(id) ?: return null
            val arr = org.json.JSONArray()
            arr.put(r.first ?: org.json.JSONObject.NULL)
            arr.put(r.second)
            return arr.toString()
        }
    }

    // ---- 前台防冻结保活：CPU 唤醒锁，防止系统暂停 WebView 渲染线程 ----
    // 只在 App 前台持有；切到后台自动释放，不影响待机耗电。
    private var wakeLock: PowerManager.WakeLock? = null

    private fun acquireWakeLock() {
        try {
            if (wakeLock == null) {
                val pm = getSystemService(POWER_SERVICE) as PowerManager
                wakeLock = pm.newWakeLock(
                    PowerManager.PARTIAL_WAKE_LOCK,
                    "moyu:game-foreground"
                ).apply { setReferenceCounted(false) }
            }
            if (wakeLock?.isHeld == false) {
                // 30 分钟超时兜底，防止异常情况下忘记释放导致长期耗电
                wakeLock?.acquire(30 * 60 * 1000L)
            }
        } catch (e: Exception) {
            Log.w("MoyuWakeLock", "acquire failed: ${e.message}")
        }
    }

    private fun releaseWakeLock() {
        try {
            wakeLock?.let { if (it.isHeld) it.release() }
        } catch (e: Exception) {
            Log.w("MoyuWakeLock", "release failed: ${e.message}")
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        // 全屏沉浸：隐藏状态栏 + 导航栏，游戏占满整屏（含刘海/挖孔区域）
        EdgeToEdgeHelper.configureDisplayCutout(window)
        window.statusBarColor = Color.TRANSPARENT
        window.navigationBarColor = Color.rgb(16, 21, 54) // 与游戏背景一致
        WindowCompat.setDecorFitsSystemWindows(window, false)
        hideSystemBars()
        webView = WebView(this).apply {
            layoutParams = FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
            setBackgroundColor(Color.rgb(16, 21, 54))
            configureSettings()
            webViewClient = GameWebViewClient()
            // JS 桥：摸鱼金 AI 交易员配置的 API 域名，注册后放行其网络请求（其余仍全离线）
            addJavascriptInterface(AiHostBridge(), "AndroidBridge")
            webChromeClient = object : WebChromeClient() {
                override fun onConsoleMessage(msg: ConsoleMessage?): Boolean {
                    // 把页面里的 console.error（含 MOYU_BOOT_ERROR 真实异常）转发到 Logcat
                    Log.d("MoyuConsole", "[${msg?.sourceId()}:${msg?.lineNumber()}] ${msg?.message()}")
                    return true
                }
            }
            setOnLongClickListener { true } // 禁用长按选择/菜单
            isHapticFeedbackEnabled = false // 禁用 WebView 触摸时的系统震动反馈（按住屏幕不再震动）
        }

        // 游戏期间屏幕常亮 + CPU 唤醒锁，减少息屏/后台冻结导致的画面闪现
        window.addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        acquireWakeLock()

        setContentView(FrameLayout(this).apply { addView(webView) })

        webView.loadUrl(gameBase + "index.html")
    }

    override fun onResume() {
        super.onResume()
        acquireWakeLock()
    }

    override fun onPause() {
        super.onPause()
        // 非前台时不持有唤醒锁，避免后台耗电
        releaseWakeLock()
    }


    /** 隐藏状态栏，保留底部导航栏（系统返回/主页/多任务可随时使用）。 */
    private fun hideSystemBars() {
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(WindowInsetsCompat.Type.statusBars())
        controller.show(WindowInsetsCompat.Type.navigationBars())
    }

    // 从后台切回、重新获得焦点时再次隐藏，避免状态栏露出
    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            hideSystemBars()
            acquireWakeLock()
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
    private fun WebView.configureSettings() {
        settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true          // localStorage 存档需要
            databaseEnabled = true
            allowFileAccess = false
            allowContentAccess = false
            useWideViewPort = true
            loadWithOverviewMode = false
            builtInZoomControls = false
            displayZoomControls = false
            javaScriptCanOpenWindowsAutomatically = true
            mediaPlaybackRequiresUserGesture = false
            cacheMode = WebSettings.LOAD_NO_CACHE
            setRenderPriority(WebSettings.RenderPriority.HIGH)
        }
        // 注意：不要在 View 层叠加 LAYER_TYPE_HARDWARE。
        // Manifest 已开启 android:hardwareAccelerated="true"（窗口级硬件加速，WebGL 2 必需），
        // 再对 WebView 调用 setLayerType(HARDWARE) 会与其冲突，反而导致 WebGL 2 上下文创建失败。
    }

    /** 把虚拟域名下的请求映射到 assets/game。 */
    private inner class GameWebViewClient : WebViewClient() {
        override fun shouldOverrideUrlLoading(
            view: WebView?,
            request: WebResourceRequest?
        ): Boolean {
            return false
        }

        override fun shouldInterceptRequest(
            view: WebView?,
            request: WebResourceRequest?
        ): WebResourceResponse? {
            val url = request?.url ?: return null
            if (url.host != gameHost) {
                // AI 白名单：域名已在摸鱼金 AI 设置里注册。请求体本身由 AndroidBridge.aiRequest
                // 原生转发（WebView 拦截层拿不到 POST body，且外部 API 无 CORS 头会被静默拦截）。
                // 此处只需放行该域名的网络访问。
                if (request.method == "POST" && url.host in allowedAiHosts) {
                    return super.shouldInterceptRequest(view, request)
                }
                // 纯离线：拦截所有外部网络请求，返回空响应
                if (url.scheme == "http" || url.scheme == "https") {
                    return WebResourceResponse(
                        "text/plain",
                        "UTF-8",
                        ByteArrayInputStream("".toByteArray())
                    )
                }
                return super.shouldInterceptRequest(view, request)
            }

            var path = Uri.decode(url.path ?: "/")
            if (path == "/" || path.isEmpty()) path = "/index.html"
            val assetPath = "game" + path

            return try {
                val input: InputStream = assets.open(assetPath)
                WebResourceResponse(mimeFor(path), "UTF-8", input).apply {
                    setResponseHeaders(
                        mapOf(
                            "Access-Control-Allow-Origin" to "*",
                            "Cache-Control" to "no-store"
                        )
                    )
                }
            } catch (e: Exception) {
                Log.w("MoyuGame", "asset miss: $assetPath")
                WebResourceResponse(
                    "text/plain",
                    "UTF-8",
                    ByteArrayInputStream("".toByteArray())
                )
            }
        }

        override fun onPageFinished(view: WebView?, url: String?) {
            super.onPageFinished(view, url)            // 自检 WebGL 能力：真机上若 WebGL 2 创建失败，可从 Logcat 直接定位根因
            view?.evaluateJavascript(
                """(function(){
                    try{
                        var c=document.createElement('canvas');
                        var gl2=c.getContext('webgl2');
                        var gl1=c.getContext('webgl');
                        var r='WebGL2='+(!!gl2)+' WebGL1='+(!!gl1);
                        if(gl2){var e=gl2.getExtension('WEBGL_debug_renderer_info');
                            if(e){r+=' GPU='+gl2.getParameter(e.UNMASKED_RENDERER_WEBGL);}}
                        return r;
                    }catch(e){return 'WebGL_ERR='+e;}
                })()""",
                { result -> Log.i("MoyuGame", "WebGL diag: $result") }
            )
        }

        override fun onReceivedError(
            view: WebView?,
            request: WebResourceRequest?,
            error: WebResourceError?
        ) {
            super.onReceivedError(view, request, error)
            if (request?.isForMainFrame == true) {
                Toast.makeText(this@MainActivity, "游戏加载失败，请重试", Toast.LENGTH_LONG).show()
            }
        }
    }

    private fun mimeFor(path: String): String = when {
        path.endsWith(".html", true) -> "text/html"
        path.endsWith(".js", true) -> "application/javascript"
        path.endsWith(".mjs", true) -> "application/javascript"
        path.endsWith(".wasm", true) -> "application/wasm"
        path.endsWith(".json", true) -> "application/json"
        path.endsWith(".css", true) -> "text/css"
        path.endsWith(".webp", true) -> "image/webp"
        path.endsWith(".png", true) -> "image/png"
        path.endsWith(".jpg", true) || path.endsWith(".jpeg", true) -> "image/jpeg"
        path.endsWith(".svg", true) -> "image/svg+xml"
        path.endsWith(".mp3", true) -> "audio/mpeg"
        path.endsWith(".ogg", true) -> "audio/ogg"
        path.endsWith(".woff2", true) -> "font/woff2"
        else -> "application/octet-stream"
    }

    override fun onKeyDown(keyCode: Int, event: KeyEvent?): Boolean {
        if (keyCode == KeyEvent.KEYCODE_BACK) {
            // 先让页面处理「弹窗 / 内嵌游戏覆盖层 / 任务视图 / 游戏内返回按钮」。
            // 注意：内嵌游戏是在 iframe 里导航的，会往 WebView 历史栈写入在线版页面，
            // 若这里先 canGoBack() 就会把 iframe 退成空白、但 neo-stage 覆盖层仍在，
            // 用户会看到纯深蓝空页。所以覆盖层等状态必须优先于 WebView 历史处理。
            webView.evaluateJavascript(
                """(function(){
                    try{
                        // 0) 玩法说明等弹窗打开时，返回键先关闭弹窗
                        var od=document.querySelector('dialog[open]');
                        if(od){ try{od.close();}catch(e){} return 'dialog-close'; }
                        // 1) 内嵌游戏覆盖层打开时，先关闭覆盖层回主界面
                        var stage=document.getElementById('neo-stage');
                        if(stage&&stage.style.display!=='none'&&window.__neoClose){window.__neoClose();return 'neo-close';}
                        // 2) 任务中心视图打开时，先退回游戏大厅
                        if(window.__neoTaskBack&&window.__neoTaskBack()){return 'task-back';}
                        // 3) 游戏内可见的「返回大厅」按钮；谁可见点谁
                        var sels=['#back-hall','#mine-back','#wuhuBack','#wr-back','#gold-back','#slot-back','#back-modes'];
                        var vis=function(el){return el&&el.hidden!==true&&el.style.display!=='none'&&el.getClientRects().length>0;};
                        for(var i=0;i<sels.length;i++){
                            var b=document.querySelector(sels[i]);
                            if(vis(b)){b.click();return sels[i];}
                        }
                        // 兜底：在线版游戏内可见的"返回"文字按钮
                        var bs=document.querySelectorAll('button');
                        for(var j=0;j<bs.length;j++){
                            var t=(bs[j].textContent||'').trim();
                            if(vis(bs[j]) && (t.indexOf('返回即玩')>=0 || t==='返回') ){
                                bs[j].click(); return 'textback';
                            }
                        }
                    }catch(e){}
                    return 'none';
                })()"""
            ) { result ->
                // 返回 'none' 表示页面没有可处理的 UI：此时才考虑 WebView 历史 / 直接退出
                if (result?.contains("none") == true) {
                    runOnUiThread {
                        if (webView.canGoBack()) webView.goBack()
                        else finish()
                    }
                }
            }
            return true
        }
        return super.onKeyDown(keyCode, event)
    }

    override fun onDestroy() {
        releaseWakeLock()
        webView.apply {
            loadUrl("about:blank")
            (parent as? ViewGroup)?.removeView(this)
            destroy()
        }
        super.onDestroy()
    }
}
