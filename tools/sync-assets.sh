#!/usr/bin/env bash
# ---------------------------------------------------------------------------
# 把仓库顶层的网页源码同步进 Android 工程资源目录
#   摸鱼电玩城/                 (网页源码，可直接静态部署 / 本地预览)
#     → 摸鱼电玩城/app/android/app/src/main/assets/game/   (构建输入)
#
# 修改网页源码后运行本脚本，再执行 tools/build-local.sh 即可产出 APK。
# ---------------------------------------------------------------------------
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
SRC="$ROOT/摸鱼电玩城"
DST="$ROOT/摸鱼电玩城/app/android/app/src/main/assets/game"

log() { printf '\033[36m[sync]\033[0m %s\n' "$*"; }

[ -d "$SRC/assets" ] || { echo "未找到网页源码目录: $SRC" >&2; exit 1; }

log "同步网页源码 → Android 资源"
rm -rf "$DST"
mkdir -p "$DST"
for item in assets games race tickets index.html sw.js manifest.webmanifest; do
  [ -e "$SRC/$item" ] && cp -a "$SRC/$item" "$DST/"
done

log "完成，共 $(find "$DST" -type f | wc -l) 个文件"
