# 摸鱼电玩城（离线版）

纯离线、可覆盖安装、签名固定的 Android 电玩城 APK 源码仓库。
所有游戏大厅、推币机、码头寻宝、打地鼠、彩票、刮刮乐等玩法均在本机 WebView 内运行，**不联网、不上传任何数据**。

- 包名：`com.example.moyuneo`
- 签名 SHA-1：`d74606e7058029f564ae74a7fdb4a3c1d225c8f0`（仓库内置 keystore，任意机器构建结果一致）
- 最低系统：Android 7.0（minSdk 24），targetSdk 37

---

## 目录结构

```
摸鱼电玩城/                       网页源码（可直接静态部署 / 本地预览）
├── index.html                    大厅主页面（10 张卡片入口）
├── assets/                       大厅与公共引擎资源
├── games/                        游戏页（含独立轻量页、码头寻宝、打地鼠）
│   ├── index.html                推币机 / 暴富机 / 转盘 / 赛马 等大厅
│   ├── lite-gold.html            摸鱼金（独立轻量页，秒进）
│   ├── lite-wheel.html           下班转盘（独立轻量页，秒进）
│   ├── lite-slots.html           彩票/刮刮乐（独立轻量页）
│   ├── lite-dock.html            码头寻宝（独立轻量页）
│   ├── lite-mole.html            打地鼠（独立轻量页）
│   ├── dock-boot.js / dock-data.js    码头寻宝概率与奖池
│   └── mole-boot.js                    打地鼠本地结算桥接
├── race/                         摸鱼赛马
├── tickets/                      彩票 / 刮刮乐
├── sw.js, manifest.webmanifest
└── app/android/                  Android 外壳工程（Kotlin + Compose）
    └── app/src/main/
        ├── java/com/example/moyuneo/    MainActivity.kt 等外壳源码
        ├── assets/game/                 构建输入（= 上面的网页源码镜像）
        └── res/                         图标与主题资源

keystore/debug.keystore           固定签名密钥（保证自构建产物可覆盖安装）
android-sdk-lite.tar.gz            精简 Android SDK（platform 37 + build-tools 36），供离线构建
tools/                             构建与同步脚本
.github/workflows/build-apk.yml    GitHub Actions 自动构建
```

> 网页源码在仓库里有两份：`摸鱼电玩城/`（编辑用）与 `摸鱼电玩城/app/android/app/src/main/assets/game/`（构建输入）。
> 改完前者运行 `tools/sync-assets.sh` 同步，再构建。

---

## 自构建

### 本地（推荐脚本，一条命令）

```bash
./tools/build-local.sh              # 首次需联网下载 Gradle 发行版与依赖
OFFLINE=1 ./tools/build-local.sh    # 依赖已缓存时完全离线，约 30 秒
```

产物：`dist/moyu-arcade-NEO.apk`

脚本会自动做三件事：

1. 解压仓库内置的精简 Android SDK 到 `.android-sdk/`，无需本地装 Android Studio
2. 用 `keystore/debug.keystore` 固定签名构建
3. **校验签名指纹**与 **APK 内网页资源与源码逐字节一致**，任一不符即失败退出

### 手动（Gradle）

```bash
cd 摸鱼电玩城/app/android
echo "sdk.dir=$PWD/../../.android-sdk" > local.properties   # 或指向本地 Android SDK
./gradlew assembleDebug
# 产物：app/build/outputs/apk/debug/app-debug.apk
```

### 云端（GitHub Actions）

`.github/workflows/build-apk.yml` 在以下情况自动构建：

| 触发方式 | 说明 |
|---|---|
| 手动 | Actions → Build Offline APK → Run workflow |
| 推送 | 改动 `摸鱼电玩城/app/android/**` 等路径时 |
| 打标签 | `v*` 标签发布时自动构建并附到 Release |

CI 使用仓库内置的精简 SDK + JDK 21，无需下载完整 Android SDK。
每次构建同时产出 `1.0`、`初版推币机`、`摸鱼电玩城` 三个版本的 APK。

---

## 签名与覆盖安装

签名密钥**随仓库提交**（`keystore/debug.keystore`，标准 Android debug 密钥，库口令 `android`）。
因此本地、CI、任何人的机器构建出的 APK 签名指纹完全一致：

```
Signer #1 certificate SHA-1 digest: d74606e7058029f564ae74a7fdb4a3c1d225c8f0
```

直接覆盖安装即可升级，**不会丢存档**（摸鱼币余额、皮肤、图鉴等均存于 WebView localStorage）。

---

## 关键实现说明

- **大厅 10 张卡**：推币机、电玩城、暴富机、下班转盘、赛马、彩票、刮刮乐、码头寻宝、打地鼠等；卡片、按钮、头像、昵称按原版视觉还原。
- **推币机双算法**：大厅第 1 张「推币机」使用旧版权威算法（JP 概率 `[6e-4, 12e-5, 3e-5, 3e-5]`，三连 `base .035 / step .0016 / threshold 6 / ceiling .3`）；第 10 张「电玩城」使用线上新版权重抽盘（普通图案各 11%，黄金鱼 6.8%，老板 5.2%；5% 聚焦盘面普通图案 42.5%、其余各 6.5%；九格独立抽取、按盘面判奖，JP 达标 700/1300/2400/3500 必出）。
  分流开关为 `localStorage.moyu_pusher_algo`（`old` / `new`），由大厅入口写入。
- **共享钱包**：大厅摸鱼币与各游戏页共用 `moyu_wallet_state_v1.balance` 与 `moyu_local_cloud_v1.moyu_solo_v1.balance`。
- **概率严格对齐**：彩票 / 刮刮乐按线上 `Co/Ro/Eo` 奖表逐档构造；码头寻宝为绿 68.89% / 蓝 20% / 紫 10% / 金 1% / 红 0.1% / 闪卡 0.01%，回售档 2/5/10/100/1000/10000。
- **轻量页秒进**：摸鱼金、下班转盘、带薪暴富机走独立轻量页（`lite-*.html`），避免加载大厅主引擎。

---

## 修改网页源码的推荐流程

```bash
# 1. 编辑 摸鱼电玩城/ 下的网页源码
# 2. 同步到构建输入目录
./tools/sync-assets.sh
# 3. 构建并校验
./tools/build-local.sh
# 4. 提交
git add -A && git commit -m "feat: ..." && git push
```
