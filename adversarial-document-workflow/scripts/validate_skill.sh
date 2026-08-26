#!/usr/bin/env bash
# validate_skill.sh - wrapper around the Claude skill-creator validator plus the
# adversarial-document-workflow structural checks. Run from anywhere.
#
#   bash scripts/validate_skill.sh [skill-folder] [skill-creator-folder]
#
# Defaults assume the standard claude-skills-backup layout.
set -u

SKILL_DIR="${1:-$(cd "$(dirname "$0")/.." && pwd)}"
SKILL_CREATOR="${2:-$(cd "$SKILL_DIR/../skill-creator" 2>/dev/null && pwd)}"
fail=0

echo "== skill folder: $SKILL_DIR"

# 1. Frontmatter / description validity
if [ -n "${SKILL_CREATOR:-}" ] && [ -f "$SKILL_CREATOR/scripts/quick_validate.py" ]; then
  python "$SKILL_CREATOR/scripts/quick_validate.py" "$SKILL_DIR" || fail=1
else
  echo "WARN: skill-creator quick_validate.py not found; skipping frontmatter validation"
fi

# 2. No residue from the code-oriented parent skill in operational content.
echo "== checking for code-mode / parent-skill residue"
if grep -rni 'codex\.local' "$SKILL_DIR/schemas" 2>/dev/null; then echo "FAIL: codex.local in schemas"; fail=1; else echo "ok: no codex.local in schemas"; fi
if grep -rn '"code"\|red_team_code\|implementer_code\|validator_code' "$SKILL_DIR/prompts" "$SKILL_DIR/schemas" "$SKILL_DIR/SKILL.md" 2>/dev/null; then echo "FAIL: code-mode residue present"; fail=1; else echo "ok: no code-mode residue"; fi
if [ -e "$SKILL_DIR/agents" ]; then echo "FAIL: agents/ directory should not exist"; fail=1; else echo "ok: no agents/ directory"; fi

# 2b. Every prompt carries the required engineered sections
echo "== checking prompt section skeleton (Lens/Objective/Requirements/Anti-Patterns)"
for f in "$SKILL_DIR"/prompts/*.md; do
  for sec in "## Lens" "## Objective" "## Requirements" "## Anti-Patterns"; do
    grep -q "^$sec" "$f" || { echo "FAIL: $(basename "$f") missing '$sec'"; fail=1; }
  done
done
echo "ok: prompt skeleton check complete"

# 3. Every schema is valid JSON
echo "== validating JSON schemas"
for f in "$SKILL_DIR"/schemas/*.json; do
  python -c "import json,sys; json.load(open(sys.argv[1]))" "$f" || { echo "FAIL: invalid JSON $f"; fail=1; }
done

# 4. Expected file inventory
echo "== file inventory"
for pair in "prompts:12" "schemas:12" "templates:11" "examples:3"; do
  d="${pair%%:*}"; want="${pair##*:}"; got=$(ls "$SKILL_DIR/$d" 2>/dev/null | wc -l | tr -d ' ')
  [ "$got" = "$want" ] && echo "ok: $d = $got" || { echo "FAIL: $d = $got (expected $want)"; fail=1; }
done

if [ "$fail" = "0" ]; then echo "ALL CHECKS PASSED"; else echo "ONE OR MORE CHECKS FAILED"; fi
exit "$fail"
