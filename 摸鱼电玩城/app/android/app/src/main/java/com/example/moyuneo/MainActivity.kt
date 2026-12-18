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
        window.navigationBarColor = Color.TRANSPARENT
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
            webChromeClient = object : WebChromeClient() {
                override fun onConsoleMessage(msg: ConsoleMessage?): Boolean {
                    // 把页面里的 console.error（含 MOYU_BOOT_ERROR 真实异常）转发到 Logcat
                    Log.d("MoyuConsole", "[${msg?.sourceId()}:${msg?.lineNumber()}] ${msg?.message()}")
                    return true
                }
            }
            setOnLongClickListener { true } // 禁用长按选择/菜单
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


    /** 隐藏状态栏与导航栏，进入全屏沉浸模式。 */
    private fun hideSystemBars() {
        val controller = WindowCompat.getInsetsController(window, window.decorView)
        controller.systemBarsBehavior =
            WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        controller.hide(WindowInsetsCompat.Type.systemBars())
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
            super.onPageFinished(view, url)
            // 自检 WebGL 能力：真机上若 WebGL 2 创建失败，可从 Logcat 直接定位根因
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
            val now = System.currentTimeMillis()
            if (now - lastBackTime < 2000) {
                finish()
            } else {
                lastBackTime = now
                Toast.makeText(this, "再按一次退出游戏", Toast.LENGTH_SHORT).show()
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
