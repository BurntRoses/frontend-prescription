#!/usr/bin/env python3
"""Collect explicit, pinned upstream files with licenses; never execute upstream code."""
import base64
from concurrent.futures import ThreadPoolExecutor, as_completed
from datetime import datetime, timezone
import hashlib
import json
from pathlib import Path
import subprocess
from urllib.parse import quote

APP = Path(__file__).resolve().parents[1]
PINS = APP / 'src/data/resource-source-pins.json'
DESTINATION = APP / 'src/vendor/frameworks'


def retrieve(repository, commit, path):
    endpoint = f'repos/{repository}/contents/{quote(path, safe="/")}?ref={commit}'
    result = json.loads(subprocess.check_output(['gh', 'api', endpoint], stderr=subprocess.PIPE))
    if result.get('encoding') != 'base64':
        raise ValueError(f'无法读取原稿：{repository}/{path}')
    return base64.b64decode(result['content'])


def collect(pin):
    repository = pin['repository'].removeprefix('https://github.com/')
    destination = DESTINATION / pin['id']
    destination.mkdir(parents=True, exist_ok=True)
    provenance = destination / 'provenance.json'
    old = json.loads(provenance.read_text()) if provenance.exists() else {}
    cached = {item['originalPath']: item for item in old.get('files', [])}
    files = []
    for original in dict.fromkeys([pin['licenseFile'], *pin['files']]):
        local = destination / original
        prior = cached.get(original)
        if (old.get('commit') == pin['commit'] and prior and local.exists()
                and hashlib.sha256(local.read_bytes()).hexdigest() == prior['sha256']):
            content = local.read_bytes()
        else:
            content = retrieve(repository, pin['commit'], original)
            local.parent.mkdir(parents=True, exist_ok=True)
            local.write_bytes(content)
        files.append({
            'originalPath': original,
            'localPath': str(local.relative_to(APP)),
            'url': f'{pin["repository"]}/blob/{pin["commit"]}/{original}',
            'bytes': len(content),
            'sha256': hashlib.sha256(content).hexdigest(),
        })
    record = {**pin, 'checkedAt': old.get('checkedAt') if old.get('commit') == pin['commit'] else datetime.now(timezone.utc).isoformat(), 'files': files}
    provenance.write_text(json.dumps(record, ensure_ascii=False, indent=2) + '\n')
    return record


def main():
    pins = json.loads(PINS.read_text())
    results = {}
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = {pool.submit(collect, pin): pin['id'] for pin in pins}
        for future in as_completed(futures):
            record = future.result()
            results[record['id']] = record
            print(record['id'], record['commit'][:10], len(record['files']), flush=True)
    ordered = [results[pin['id']] for pin in pins]
    (APP / 'src/data/resource-source-manifest.json').write_text(json.dumps(ordered, ensure_ascii=False, indent=2) + '\n')


if __name__ == '__main__':
    main()
