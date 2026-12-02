#!/usr/bin/env python3
"""Print the design choices in a workbench export without copying preview content."""

import argparse
import json
import sys
from pathlib import Path


def pick(record, keys):
    return {key: record[key] for key in keys if key in record}


def read_choices(document):
    if not isinstance(document, dict):
        raise ValueError("需要工作台导出的 JSON 对象")
    schema = document.get("schema")
    if schema == "frontend-design-system/v1":
        system = document
        recipe = {}
    elif schema == "frontend-prescription/v2":
        recipe = document
        system = recipe.get("sharedDesignSystem") or recipe.get("designSystem")
        if not isinstance(system, dict) or system.get("schema") != "frontend-design-system/v1":
            raise ValueError("缺少设计系统，请从工作台的“当前处方”重新下载 JSON")
    else:
        raise ValueError("无法识别处方版本，请使用 DESIGN.md 或工作台导出的 JSON")
    if not isinstance(system.get("rules"), dict) or not system["rules"]:
        raise ValueError("处方没有可读取的设计规则")
    return {
        "schema": schema,
        **pick(system, ("intent", "scope", "valuePolicy", "construction", "rules", "tokens", "locks",
                        "effects", "colorSchemes", "principles", "mandatory", "sources")),
        **pick(recipe, ("buttonStyle", "componentRules", "visualEffects", "referenceSources")),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("prescription", type=Path, help="工作台的处方 JSON 或 design-system.json")
    path = parser.parse_args().prescription
    try:
        value = json.loads(path.read_text(encoding="utf-8-sig"))
        output = read_choices(value)
    except (OSError, ValueError) as error:
        parser.exit(1, f"无法读取 {path}：{error}\n")
    json.dump(output, sys.stdout, ensure_ascii=False, indent=2)
    sys.stdout.write("\n")


if __name__ == "__main__":
    main()
