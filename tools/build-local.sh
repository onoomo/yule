#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# 摸鱼电玩城 · 一键自构建（完全离线）
#
#   ./tools/build-local.sh            # 正常构建（首次需联网拉 Gradle 依赖）
#   OFFLINE=1 ./tools/build-local.sh  # 离线构建（依赖已缓存时使用）
#
# 产物：dist/moyu-arcade-NEO.apk
# 签名：仓库内置 keystore，SHA-1 d74606e7058029f564ae74a7fdb4a3c1d225c8f0
#       与已交付版本一致，可直接覆盖安装、保留存档。
# ---------------------------------------------------------------------------
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PROJECT="$ROOT/摸鱼电玩城/app/android"
SDK="$ROOT/.android-sdk"
OUT="$ROOT/dist"
EXPECT_SHA1="d74606e7058029f564ae74a7fdb4a3c1d225c8f0"
APK_NAME="moyu-arcade-NEO.apk"

log() { printf '\033[36m[build]\033[0m %s\n' "$*"; }

# 1) 准备 Android SDK：优先用仓库内置的精简 SDK（离线可复现）
if [ ! -d "$SDK/platforms/android-37.0" ] || [ ! -d "$SDK/build-tools/36.0.0" ]; then
  log "解压内置精简 Android SDK → $SDK"
  rm -rf "$SDK"
  mkdir -p "$SDK"
  tar -xzf "$ROOT/android-sdk-lite.tar.gz" -C "$SDK"
fi
log "SDK: $SDK"

# 2) 指向 SDK（local.properties 不入库）
echo "sdk.dir=$SDK" > "$PROJECT/local.properties"

# 3) 构建
GRADLE_ARGS=(--no-daemon --console=plain)
if [ "${OFFLINE:-0}" = "1" ]; then
  GRADLE_ARGS+=(--offline)
  log "离线模式构建"
else
  log "构建中（首次需要下载 Gradle 发行版与依赖）"
fi
cd "$PROJECT"
chmod +x gradlew 2>/dev/null || true
./gradlew assembleDebug "${GRADLE_ARGS[@]}"

# 4) 收集产物
mkdir -p "$OUT"
BUILT="$PROJECT/app/build/outputs/apk/debug/app-debug.apk"
[ -f "$BUILT" ] || { echo "构建产物缺失: $BUILT" >&2; exit 1; }
cp "$BUILT" "$OUT/$APK_NAME"
log "产物: $OUT/$APK_NAME ($(stat -c%s "$OUT/$APK_NAME") 字节)"

# 5) 校验签名指纹必须等于固定值
APKSIGNER="$SDK/build-tools/36.0.0/apksigner"
SHA1="$("$APKSIGNER" verify --print-certs "$OUT/$APK_NAME" 2>/dev/null \
        | grep -i 'certificate SHA-1 digest' | head -1 | awk '{print $NF}')"
if [ "$SHA1" != "$EXPECT_SHA1" ]; then
  echo "签名校验失败: 期望 $EXPECT_SHA1，实际 ${SHA1:-未知}" >&2
  exit 1
fi
log "签名校验通过: SHA-1 $SHA1"

# 6) 校验打包进 APK 的网页资源与源码一致
if command -v unzip >/dev/null 2>&1; then
  TMP="$(mktemp -d)"
  unzip -q -o "$OUT/$APK_NAME" "assets/game/*" -d "$TMP"
  if diff -rq "$ROOT/摸鱼电玩城" "$TMP/assets/game" \
       --exclude=app --exclude="*.apk" >/dev/null 2>&1; then
    log "资源校验通过: APK 内网页资源与仓库源码逐字节一致"
  else
    echo "资源校验失败: APK 内资源与源码不一致（可运行 tools/sync-assets.sh 修复）" >&2
    rm -rf "$TMP"
    exit 1
  fi
  rm -rf "$TMP"
fi

log "完成 ✅"
