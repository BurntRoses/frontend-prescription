#!/usr/bin/env python3
"""Build the workbench contract from the project's mandatory rules."""
import json
import re
from pathlib import Path

app = Path(__file__).resolve().parents[1]
source = app.parent / '设计强制规范.md'
output = app / 'src/data/design-contract.json'
if not source.is_file():
    # The standalone export includes the already generated contract.
    if not output.is_file():
        raise SystemExit('找不到设计强制规范')
    raise SystemExit(0)

markdown = source.read_text(encoding='utf-8')
version = re.search(r'规则版本 (\d+\.\d+)', markdown)
expected_ids = 'L01 L02 L03 L04 C01 C02 C03 F01 F02 F03 T01 T02 R01'.split()
rules = []
for line in markdown.splitlines():
    fields = [field.strip() for field in line.split('|')[1:-1]]
    if len(fields) != 4 or not re.match(r'^[LCFTR]\d\d ', fields[0]):
        continue
    label, condition, rule, acceptance = fields
    identifier, title = label.split(' ', 1)
    group = {'T01': 'copy', 'T02': 'design'}.get(identifier, 'quality')
    rules.append(dict(id=identifier, title=title, when=condition, rule=rule, acceptance=acceptance, group=group))
if not version or [rule['id'] for rule in rules] != expected_ids or any(not all(rule.values()) for rule in rules):
    raise SystemExit('设计强制规范的版本、编号或字段有误')
for rule in rules:
    rule['version'] = version.group(1)
output.write_text(json.dumps(rules, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
