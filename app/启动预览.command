#!/bin/zsh
cd -- "${0:A:h}" || exit 1

if [[ -f dist/index.html ]] && command -v python3 >/dev/null; then
  exec python3 scripts/preview.py
fi
if [[ -f 前端处方.html ]]; then
  exec open "./前端处方.html"
fi
print -u2 '请先在项目目录运行 pnpm build 生成离线工作台。'
exit 1
