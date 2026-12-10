#!/usr/bin/env python3
"""Tests de conformite pour data/diets.json (et verification PubMed optionnelle avec --online)."""
import json, os, re, sys, unicodedata, urllib.request, xml.etree.ElementTree as ET

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
sys.path.insert(0, os.path.join(ROOT, "tools"))
import build_bundle


def squash(s):
    return re.sub(r"[^a-z0-9]", "", unicodedata.normalize("NFKC", s).lower())


def load_diets():
    with open(os.path.join(ROOT, "data", "diets.json"), encoding="utf-8") as f:
        return json.load(f)["diets"]


def test_diets_structure():
    diets = load_diets()
    assert len(diets) >= 7, f"attendu >= 7 regimes, trouve {len(diets)}"
    ids = set()
    for d in diets:
        did = d["id"]
        assert did not in ids, f"identifiant en double: {did}"
        ids.add(did)
        assert d["category"] in build_bundle.VALID_DIET_CATEGORIES, f"{did}: categorie invalide"
        assert d["evidence_status"] in build_bundle.VALID_DIET_EVIDENCE, f"{did}: evidence_status invalide"
        assert d["status"] == "verifie", f"{did}: ne doit jamais etre publie sans relecteur humain"
        assert d["reviewed_by"] is None and d["reviewed_on"] is None, f"{did}: champs relecture non nuls"
        for field in ("fr", "why", "for_whom", "foods_recommended", "caution"):
            assert d.get(field, "").strip(), f"{did}: champ {field} vide"
        assert d["sources"], f"{did}: aucune source"
        for s in d["sources"]:
            assert s["kind"] == "pmid" and str(s["pmid"]).isdigit(), f"{did}: PMID invalide"
            assert s["url"] == f"https://pubmed.ncbi.nlm.nih.gov/{s['pmid']}/", f"{did}: URL PubMed invalide"
            assert s["title"].strip() and s["quote"].strip(), f"{did}: titre ou extrait vide"


def test_blood_type_diet_is_non_valide():
    diets = {d["id"]: d for d in load_diets()}
    assert "groupe_sanguin" in diets, "fiche groupe_sanguin absente"
    bt = diets["groupe_sanguin"]
    assert bt["evidence_status"] == "non_valide", "le regime groupe sanguin doit etre marque non_valide"
    assert bt["category"] == "idees_recues", "le regime groupe sanguin doit etre dans idees_recues"
    pmids = {s["pmid"] for s in bt["sources"]}
    assert {"23697707", "24454746"}.issubset(pmids), f"PMID attendus absents: {pmids}"


def verify_pubmed_online():
    diets = load_diets()
    pmids = sorted({s["pmid"] for d in diets for s in d["sources"]})
    url = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&retmode=xml&id=" + ",".join(pmids)
    raw = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "apothecaria-diets/0.1"}), timeout=30).read()
    root = ET.fromstring(raw)
    pub = {}
    for art in root.findall(".//PubmedArticle"):
        p = art.findtext(".//PMID")
        t = "".join(art.find(".//ArticleTitle").itertext())
        ab = " ".join("".join(a.itertext()) for a in art.findall(".//Abstract/AbstractText"))
        pub[p] = (t, ab)
    checked = 0
    for d in diets:
        for s in d["sources"]:
            pmid = s["pmid"]
            assert pmid in pub, f"PMID {pmid} introuvable sur PubMed"
            t, ab = pub[pmid]
            assert squash(s["title"]) == squash(t), f"Titre different pour PMID {pmid}: {s['title']!r} != {t!r}"
            assert squash(s["quote"]) in squash(ab), f"Extrait absent de l'abstract pour PMID {pmid}"
            checked += 1
    print(f"PUBMED OK : {checked}/{checked} sources (titres + extraits mot pour mot) verifiees en ligne.")


if __name__ == "__main__":
    for fn in (test_diets_structure, test_blood_type_diet_is_non_valide):
        fn()
        print("OK", fn.__name__)
    if "--online" in sys.argv:
        verify_pubmed_online()
