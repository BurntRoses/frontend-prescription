#!/usr/bin/env python3
"""Serve the built board without requiring Node or a package manager."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import argparse
import threading
import webbrowser

parser = argparse.ArgumentParser()
parser.add_argument('--no-open', action='store_true')
args = parser.parse_args()
root = Path(__file__).resolve().parent.parent / 'dist'
if not (root / 'index.html').is_file():
    raise SystemExit('请先运行 pnpm build。')
for port in range(4173, 4184):
    try:
        server = ThreadingHTTPServer(('127.0.0.1', port), partial(SimpleHTTPRequestHandler, directory=str(root)))
        break
    except OSError:
        continue
else:
    raise SystemExit('4173–4183 端口均被占用，请关闭旧预览后重试。')
url = f'http://127.0.0.1:{port}/'
print(f'前端处方：{url}', flush=True)
print('关闭此窗口或按 Ctrl+C 停止本地预览。', flush=True)
if not args.no_open:
    threading.Timer(.4, lambda: webbrowser.open(url)).start()
try:
    server.serve_forever()
except KeyboardInterrupt:
    pass
finally:
    server.server_close()
