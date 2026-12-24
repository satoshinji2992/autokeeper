#!/usr/bin/env bash
# AutoKeeper 一键安装（Linux、WSL）：
#   curl -fsSL https://raw.githubusercontent.com/satoshinji2992/autokeeper/main/install.sh | bash
# 没有 uv 就先装 uv，再用 uv tool 装好 autokeeper 命令；再运行一次就是更新。
# 已经有 uv 的话，这个脚本做的就是：uv tool install autokeeper，然后 autokeeper setup。
# 可选环境变量：
#   AUTOKEEPER_VERSION  装哪个版本，如 0.0.7（默认最新）
#   AUTOKEEPER_EXTRAS   可选组件，如 graphrag（模组原文检索，约 1 GB）
#   AUTOKEEPER_AGENT_CLI  内置工作区 CLI：auto（默认，跟随模型方案，第三方 API 默认 Claude Code）/ claude / codex
#   AUTOKEEPER_NO_LOGIN=1  跳过联网选项和模型设置，首次交互运行时再询问
#   AUTOKEEPER_NO_MODIFY_PATH=1  不改 shell 配置文件里的 PATH
#   AUTOKEEPER_NO_STATS=1  跳过匿名安装统计
set -euo pipefail

VERSION="${AUTOKEEPER_VERSION:-}"
EXTRAS="${AUTOKEEPER_EXTRAS:-}"
OFFICIAL_INDEX=https://pypi.org/simple
MIRROR_INDEX=https://pypi.tuna.tsinghua.edu.cn/simple

say() { printf '\033[1m%s\033[0m\n' "$*"; }
warn() { printf '\033[33m%s\033[0m\n' "$*" >&2; }
die() { printf '\033[31m%s\033[0m\n' "$*" >&2; exit 1; }

if [ "$(uname -s)" = "Darwin" ]; then
  die "macOS 支持与发布已暂停。目前请使用 Windows 或 Linux。"
fi

if ! command -v uv >/dev/null; then
  say "安装 uv（Python 环境管理）…"
  command -v curl >/dev/null || die "需要 curl 来下载 uv：Debian/Ubuntu 用 sudo apt install curl"
  if [ -n "${AUTOKEEPER_NO_MODIFY_PATH:-}" ]; then export UV_NO_MODIFY_PATH=1; fi
  curl -LsSf https://astral.sh/uv/install.sh | sh || die "uv 没装好：上面是它的报错。检查网络后再运行一次。"
  export PATH="${UV_INSTALL_DIR:-$HOME/.local/bin}:$HOME/.cargo/bin:$PATH"
  command -v uv >/dev/null || die "uv 装好了但找不到，开一个新终端再运行一次"
fi

if ! command -v node >/dev/null || ! command -v npm >/dev/null; then
  warn "没找到 Node.js：伤害、理智这些骰子要用它。装好 Node.js 22 或更新的版本（https://nodejs.org，或 sudo apt install nodejs npm）后运行 autokeeper setup。"
fi

# setup checks the renderer after Python dependencies (including chafa.py) are installed.

name="autokeeper${EXTRAS:+[$EXTRAS]}"
if [ -n "$VERSION" ]; then
  VERSION="${VERSION#v}"
  [[ "$VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+([.a-zA-Z0-9+-]*)$ ]] || die "AUTOKEEPER_VERSION 格式无效。"
fi
spec="$name${VERSION:+==$VERSION}"

say "安装 autokeeper 命令（第一次要下载依赖，几分钟）…"
install_from() {
  uv tool install --force --refresh-package autokeeper --python 3.12 --default-index "$1" "$2"
}
if output=$(install_from "$OFFICIAL_INDEX" "$spec" 2>&1); then
  printf '%s\n' "$output"
else
  printf '%s\n' "$output" >&2
  case "${output,,}" in
    *"timed out"*|*"operation timeout"*|*"connection timeout"*|*"read timeout"*|*"request timeout"*)
      warn "官方 PyPI 超时，改用清华镜像重试一次。"
      fallback_spec="$spec"
      # An out-of-date mirror must not downgrade an existing installation.
      if [ -z "$VERSION" ] && tool_bin=$(uv tool dir --bin) && [ -x "$tool_bin/autokeeper" ]; then
        installed=$("$tool_bin/autokeeper" --version 2>/dev/null || true)
        if [[ "$installed" =~ ^autokeeper[[:space:]]+([0-9]+(\.[0-9]+)+)$ ]]; then
          fallback_spec="$name>=${BASH_REMATCH[1]}"
        fi
      fi
      install_from "$MIRROR_INDEX" "$fallback_spec" || die "清华镜像安装失败：请查看上面的 uv 报错。"
      ;;
    *) die "autokeeper 没装好：上面是 uv 的报错。检查网络后再运行一次。" ;;
  esac
fi
BIN="$(uv tool dir --bin)"

if [ -z "${AUTOKEEPER_NO_STATS:-}" ] && command -v curl >/dev/null; then
  stats_url="${AUTOKEEPER_INSTALL_STATS_URL:-https://seiyuumatch.org/_autokeeper/v1/install}"
  curl -fsS --connect-timeout 2 --max-time 3 -H "Content-Type: application/json" \
    -d '{"os":"linux"}' "$stats_url" >/dev/null 2>&1 || true
fi

say "初始化…"
setup_args=()
if [ -n "${AUTOKEEPER_AGENT_CLI:-}" ]; then
  setup_args+=(--cli "$AUTOKEEPER_AGENT_CLI")
fi
if [ -z "${AUTOKEEPER_NO_LOGIN:-}" ] && { : </dev/tty; } 2>/dev/null; then  # a terminal to ask in; curl | bash gives the script stdin
  "$BIN/autokeeper" setup "${setup_args[@]}" </dev/tty || die "初始化没完成：上面是报错。解决后运行 autokeeper setup。"
else
  "$BIN/autokeeper" setup --no-login "${setup_args[@]}" || die "初始化没完成：上面是报错。解决后运行 autokeeper setup。"
fi

case ":$PATH:" in
  *":$BIN:"*) say "装好了。在任意目录输入 autokeeper 开始。" ;;
  *)
    if [ -z "${AUTOKEEPER_NO_MODIFY_PATH:-}" ] && ! uv tool update-shell >/dev/null 2>&1; then
      warn "没能把 $BIN 加进 PATH，自己在 shell 配置文件里加一行：export PATH=\"$BIN:\$PATH\""
    fi
    say "装好了。开一个新终端（或运行 export PATH=\"$BIN:\$PATH\"），在任意目录输入 autokeeper 开始。"
    ;;
esac
