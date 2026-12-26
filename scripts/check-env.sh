#!/usr/bin/env bash
# Local toolchain check for NetBrid development.
# Usage: npm run env:check
set -uo pipefail

cd "$(dirname "$0")/.." || exit 1

fail=0
ok() { printf '  ✓ %s\n' "$*"; }
warn() { printf '  ! %s\n' "$*"; }
bad() { printf '  ✗ %s\n' "$*"; fail=1; }

echo "== NetBrid 环境检查 =="

if command -v node >/dev/null 2>&1; then
  major="$(node -p 'process.versions.node.split(".")[0]' 2>/dev/null || echo 0)"
  if [ "$major" -ge 24 ]; then
    ok "Node $(node -v)"
  else
    bad "Node 需要 >= 24，当前 $(node -v)"
  fi
else
  bad "node 未安装"
fi

for cmd in npm npx git curl; do
  if command -v "$cmd" >/dev/null 2>&1; then
    ok "$cmd: $(command -v "$cmd")"
  else
    bad "$cmd 未安装"
  fi
done

for cmd in jq gh serve bsk; do
  if command -v "$cmd" >/dev/null 2>&1; then
    ok "$cmd: $(command -v "$cmd")"
  else
    warn "$cmd 未安装（建议安装，不阻塞核心校验）"
  fi
done

if npx --no-install playwright --version >/dev/null 2>&1; then
  ok "Playwright $(npx --no-install playwright --version 2>/dev/null | tail -1)"
  exe="$(node -e "try{console.log(require('@playwright/test').chromium.executablePath())}catch(e){process.exit(1)}" 2>/dev/null || true)"
  if [ -n "$exe" ] && [ -x "$exe" ]; then
    ok "Chromium: $exe"
  else
    bad "Playwright Chromium 缺失，执行 npx playwright install chromium"
  fi
else
  bad "Playwright 未安装（npm ci 后重试）"
fi

hooks="$(git config --get core.hooksPath || true)"
if [ "$hooks" = ".githooks" ]; then
  ok "git hooksPath=.githooks"
else
  warn "git hooksPath 未设为 .githooks（当前: ${hooks:-未设置}）"
fi

if command -v docker >/dev/null 2>&1; then
  if docker info >/dev/null 2>&1; then
    ok "Docker $(docker --version)"
  else
    warn "docker daemon 当前不可用（本项目不依赖本地 Docker）"
  fi
else
  warn "Docker 未安装（本项目不依赖本地 Docker；镜像由 CI 构建，功能验证在 OMV 上进行）"
fi

if command -v gh >/dev/null 2>&1; then
  if gh auth status >/dev/null 2>&1; then
    ok "gh 已登录"
  else
    warn "gh 未登录（需要时从 Vaultwarden 注入 Token，不落盘）"
  fi
fi

if [ -f .nvmrc ] && [ "$(tr -d '[:space:]' < .nvmrc)" = "24" ]; then
  ok ".nvmrc=24"
else
  warn ".nvmrc 未设置为 24"
fi

echo
if [ "$fail" -eq 0 ]; then
  echo "环境检查通过（警告项按需处理）"
else
  echo "环境检查存在阻塞项"
  exit 1
fi
