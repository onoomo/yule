package com.example.offline.util

import android.os.Build
import android.view.Window
import android.view.WindowManager
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsControllerCompat

/**
 * 全屏沉浸 / 挖孔屏适配工具（API 24–37）。
 *
 * - API < 28：无标准 DisplayCutout API，退化为普通 edge-to-edge 全屏；
 * - API >= 28：允许内容绘制到刘海/挖孔区域（SHORT_EDGES），状态栏也延伸进去；
 * - 全版本：内容绘制到系统栏背后，由 Compose 侧用 WindowInsets.safeDrawing 避让。
 */
object EdgeToEdgeHelper {

    /** 配置挖孔屏模式并开启 edge-to-edge。 */
    fun configureDisplayCutout(window: Window) {
        // 内容绘制到状态栏/导航栏背后（所有版本）
        WindowCompat.setDecorFitsSystemWindows(window, false)

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            // API 28+：内容可延伸到短边挖孔区，左右两侧挖孔不遮挡正文
            window.attributes = window.attributes.apply {
                layoutInDisplayCutoutMode =
                    WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
            }
        }
    }

    /** 设置状态栏/导航栏图标明暗（浅色背景传 true）。 */
    fun setSystemBarsAppearance(window: Window, light: Boolean) {
        WindowInsetsControllerCompat(window, window.decorView).apply {
            isAppearanceLightStatusBars = light
            isAppearanceLightNavigationBars = light
        }
    }
}
