"""Controle de la liste fermee des types d'affirmation. Lancer : python tests/test_claim_types.py"""
import glob, json, os, re, sys

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.join(here, "..")
sys.path.insert(0, os.path.join(root, "tools"))
import build_bundle

# 1. Refus d'un type inconnu ou ancien synonyme
for bad_type in ("side_effect", "undesirable_effect", "adverse", "quality", "type_inconnu", "", None):
    err = build_bundle.check_claim_type({"id": "test-01", "type": bad_type})
    assert err is not None, f"type invalide accepte : {bad_type!r}"

# 2. Acceptation de chaque type canonique
for ok_type in build_bundle.VALID_CLAIM_TYPES:
    assert build_bundle.check_claim_type({"id": "test-01", "type": ok_type}) is None, ok_type

# 3. Toutes les fiches data/claims/*.json respectent la liste fermee
total = 0
for path in sorted(glob.glob(os.path.join(root, "data", "claims", "*.json"))):
    for cl in json.load(open(path, encoding="utf-8")):
        total += 1
        err = build_bundle.check_claim_type(cl)
        assert err is None, f"{os.path.basename(path)}: {err}"
assert total > 0

# 4. Coherence entre tools/build_bundle.py et app/src/library.ts
lib_src = open(os.path.join(root, "app", "src", "library.ts"), encoding="utf-8").read()
m = re.search(r"export const CLAIM_TYPES\s*=\s*\[(.*?)\]\s*as const", lib_src, re.S)
assert m, "CLAIM_TYPES introuvable dans app/src/library.ts"
ts_types = set(re.findall(r"'([^']+)'", m.group(1)))
assert ts_types == set(build_bundle.VALID_CLAIM_TYPES), f"ecart Python/TS : {ts_types ^ set(build_bundle.VALID_CLAIM_TYPES)}"

print(f"4/4 tests types d'affirmation OK ({total} affirmations, {len(build_bundle.VALID_CLAIM_TYPES)} types canoniques)")
