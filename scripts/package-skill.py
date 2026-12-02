"""Build the single downloadable skill and its Agent Skills discovery index."""
import hashlib
import json
import re
import sys
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
source = root / "skills" / "frontend-prescription"
output = Path(sys.argv[1]) / ".well-known" / "agent-skills"
output.mkdir(parents=True, exist_ok=True)

frontmatter = (source / "SKILL.md").read_text(encoding="utf-8").split("---", 2)[1]
description = re.search(r"^description: (.+)$", frontmatter, re.MULTILINE).group(1)
archive = output / (source.name + ".zip")
with ZipFile(archive, "w") as bundle:
    for path in sorted(source.rglob("*")):
        if path.is_file():
            item = ZipInfo(path.relative_to(source).as_posix(), date_time=(1980, 1, 1, 0, 0, 0))
            item.create_system = 3
            item.external_attr = (0o100755 if path.stat().st_mode & 0o111 else 0o100644) << 16
            bundle.writestr(item, path.read_bytes(), compress_type=ZIP_DEFLATED)

digest = hashlib.sha256(archive.read_bytes()).hexdigest()
index = {
    "$schema": "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
    "skills": [{
        "name": source.name,
        "description": description,
        "type": "archive",
        "url": archive.name,
        "digest": "sha256:" + digest,
    }],
}
(output / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
