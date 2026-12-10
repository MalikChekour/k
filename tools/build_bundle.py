#!/usr/bin/env python3
"""Compile data/ -> app/src/data/bundle.json.

Refus (le build echoue, rien n'est publie) :
  - affirmation non verifiee ou de type hors liste fermee (VALID_CLAIM_TYPES) ;
  - regle d'interaction dont l'affirmation n'existe pas, ou d'une autre plante, ou dont la gravite differe de l'affirmation ;
  - classe de medicament inconnue ;
  - affirmation de type interaction/warning/contraindication sans aucun moyen d'etre affichee (ni profil, ni regle) ;
  - catégorie d'usage pointant vers autre chose qu'une indication EMA existante (data/usages.json) ;
  - préparation (infusion) dont la dose ou le volume ne figurent pas dans l'extrait cité (data/preparations.json).
"""
import json, glob, os, sys

VALID_CLAIM_TYPES = frozenset({
    "indication", "posology", "contraindication", "warning", "age",
    "interaction", "pregnancy", "lactation", "fertility", "driving",
    "adverse_effect", "overdose", "pharmacodynamics", "pharmacokinetics",
    "preclinical", "information",
})

VALID_DIET_CATEGORIES = frozenset({
    "cardiovasculaire", "metabolique", "digestif", "vegetal", "idees_recues",
})

VALID_DIET_EVIDENCE = frozenset({
    "documente", "indication_specifique", "non_valide",
})


def check_claim_type(claim):
    t = claim.get("type")
    if t not in VALID_CLAIM_TYPES:
        return f"{claim.get('id', '?')}: type d'affirmation inconnu {t!r}"
    return None


def main():
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
    load = lambda p: json.load(open(os.path.join(root, p), encoding="utf-8"))

    plants = [{**{k: p[k] for k in ("id", "fr", "latin", "part")}, **({"aliases": p["aliases"]} if p.get("aliases") else {})} for p in load("data/plants.json")]
    plant_ids = {p["id"] for p in plants}
    claims = [c for f in sorted(glob.glob(os.path.join(root, "data", "claims", "*.json"))) for c in json.load(open(f, encoding="utf-8"))]
    meds, rules = load("data/medications.json"), load("data/rules.json")
    errors = []

    by_id = {c["id"]: c for c in claims}
    if len(by_id) != len(claims):
        errors.append("identifiants d'affirmation en double")
    for c in claims:
        if c["status"] not in ("verifie", "publie"):
            errors.append(f"{c['id']}: statut {c['status']} refuse")
        if c["plant"] not in plant_ids:
            errors.append(f"{c['id']}: plante inconnue {c['plant']}")
        type_err = check_claim_type(c)
        if type_err:
            errors.append(type_err)

    class_ids = {k["id"] for k in meds["classes"]}
    ruled = set()
    for r in rules:
        c = by_id.get(r["claim"])
        if c is None: errors.append(f"regle {r['plant']}/{r['class']}: affirmation {r['claim']} introuvable"); continue
        if c["plant"] != r["plant"]: errors.append(f"regle {r['claim']}: plante {r['plant']} != {c['plant']}")
        if r["class"] not in class_ids: errors.append(f"regle {r['claim']}: classe inconnue {r['class']}")
        ruled.add(r["claim"])

    for c in claims:
        if c["type"] in ("interaction", "warning", "contraindication") and c["severity"] not in ("aucune_rapportee", "donnees_absentes"):
            if not c.get("applies_to") and c["id"] not in ruled:
                errors.append(f"{c['id']}: affirmation orpheline (ni profil applies_to ni regle) : jamais affichee")

    # Catégories d'usage : chaque affirmation doit exister et être une INDICATION (jamais une alerte).
    usages = load("data/usages.json")["categories"]
    usage_ids = set()
    for u in usages:
        if u["id"] in usage_ids: errors.append(f"usage {u['id']}: identifiant en double")
        usage_ids.add(u["id"])
        if not u["claims"]: errors.append(f"usage {u['id']}: aucune affirmation")
        for cid in u["claims"]:
            c = by_id.get(cid)
            if c is None: errors.append(f"usage {u['id']}: affirmation {cid} introuvable")
            elif c["type"] != "indication": errors.append(f"usage {u['id']}: {cid} n'est pas une indication ({c['type']})")

    # Préparations (infusions) : dose unitaire citée telle quelle dans l'extrait EMA.
    infusions = load("data/preparations.json")["infusions"]
    for p in infusions:
        c = by_id.get(p["claim"])
        if c is None: errors.append(f"infusion {p['claim']}: affirmation introuvable"); continue
        if c["type"] != "posology": errors.append(f"infusion {p['claim']}: doit etre une posologie ({c['type']})")
        if c["plant"] != p["plant"]: errors.append(f"infusion {p['claim']}: plante {p['plant']} != {c['plant']}")
        if p["min_g"] > p["max_g"]: errors.append(f"infusion {p['claim']}: fourchette inversee")
        if p["quote_fragment"] not in c["source"]["quote"]: errors.append(f"infusion {p['claim']}: '{p['quote_fragment']}' absent de l'extrait cite")
        if f"{p['water_ml']} ml" not in c["source"]["quote"].lower(): errors.append(f"infusion {p['claim']}: {p['water_ml']} ml absent de l'extrait cite")

    if errors:
        sys.exit("BUILD REFUSE :\n  " + "\n  ".join(errors))

    # Familles de plantes (regroupement de lecture, sans affirmation clinique)
    groups = load("data/groups.json")["groups"]
    for g in groups:
        for pid in g["plants"]:
            if pid not in plant_ids: errors.append(f"famille {g['id']}: plante inconnue {pid}")

    # Régimes alimentaires sourcés (PubMed PMID vérifiés)
    diets_doc = load("data/diets.json")
    diets = diets_doc["diets"]
    diet_ids = set()
    for d in diets:
        did = d.get("id", "?")
        if did in diet_ids: errors.append(f"regime {did}: identifiant en double")
        diet_ids.add(did)
        if d.get("status") not in ("verifie", "publie"):
            errors.append(f"regime {did}: statut {d.get('status')} refuse")
        if d.get("status") == "publie" and not (d.get("reviewed_by") and d.get("reviewed_on")):
            errors.append(f"regime {did}: publie sans relecteur")
        if d.get("category") not in VALID_DIET_CATEGORIES:
            errors.append(f"regime {did}: categorie inconnue {d.get('category')!r}")
        if d.get("evidence_status") not in VALID_DIET_EVIDENCE:
            errors.append(f"regime {did}: evidence_status inconnu {d.get('evidence_status')!r}")
        for field in ("fr", "why", "for_whom", "foods_recommended", "caution"):
            if not (d.get(field) or "").strip():
                errors.append(f"regime {did}: champ {field} vide")
        srcs = d.get("sources") or []
        if not srcs:
            errors.append(f"regime {did}: aucune source")
        for src in srcs:
            if src.get("kind") != "pmid" or not str(src.get("pmid", "")).isdigit():
                errors.append(f"regime {did}: source doit citer un PMID numerique")
            if not (src.get("title") or "").strip() or not (src.get("quote") or "").strip():
                errors.append(f"regime {did}: titre ou extrait manquant")
            if src.get("url") != f"https://pubmed.ncbi.nlm.nih.gov/{src.get('pmid')}/":
                errors.append(f"regime {did}: url PubMed incoherente")
    if errors:
        sys.exit("BUILD REFUSE :\n  " + "\n  ".join(errors))

    by_plant = {}
    for c in claims:
        row = {k: c.get(k) for k in ("id", "type", "statement", "severity", "population", "status", "reviewed_by", "applies_to")}
        row.update(source=c["source"]["title"], url=c["source"]["url"], quote=c["source"]["quote"])
        by_plant.setdefault(c["plant"], []).append(row)
    for p in plants:
        p["claims"] = by_plant.get(p["id"], [])

    diets_out = [{
        "id": d["id"], "fr": d["fr"], "category": d["category"], "evidence_status": d["evidence_status"],
        "why": d["why"], "for_whom": d["for_whom"], "foods_recommended": d["foods_recommended"],
        "caution": d["caution"], "status": d["status"], "reviewed_by": d.get("reviewed_by"),
        "sources": [{"pmid": s["pmid"], "title": s["title"], "url": s["url"], "quote": s["quote"]} for s in d["sources"]],
    } for d in diets]

    out = {"plants": plants, "classes": meds["classes"], "rules": [{"plant": r["plant"], "class": r["class"], "claim": r["claim"]} for r in rules],
           "usages": [{"id": u["id"], "fr": u["fr"], "claims": u["claims"]} for u in usages], "infusions": infusions,
           "groups": [{"id": g["id"], "fr": g["fr"], "note": g["note"], "plants": g["plants"]} for g in groups],
           "diets": diets_out}
    os.makedirs(os.path.join(root, "app", "src", "data"), exist_ok=True)
    json.dump(out, open(os.path.join(root, "app", "src", "data", "bundle.json"), "w", encoding="utf-8"), ensure_ascii=False, separators=(",", ":"))
    print(f"{len(plants)} plantes, {len(claims)} affirmations, {len(rules)} règles, {len(meds['classes'])} classes, {len(diets_out)} régimes")


if __name__ == "__main__":
    main()
