import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { DIET_CATEGORIES, DIET_CATEGORY_LABEL, EVIDENCE_LABEL, filterDiets, type Diet } from './diets.ts';

const bundle = JSON.parse(fs.readFileSync(new URL('./data/bundle.json', import.meta.url), 'utf8'));
const diets: Diet[] = bundle.diets;

test('bundle contient les régimes sourcés et vérifiés (jamais publiés sans relecteur)', () => {
  assert.ok(Array.isArray(diets) && diets.length >= 7);
  for (const d of diets) {
    assert.ok(DIET_CATEGORY_LABEL[d.category], `catégorie inconnue : ${d.category}`);
    assert.ok(EVIDENCE_LABEL[d.evidence_status], `statut preuve inconnu : ${d.evidence_status}`);
    assert.equal(d.status, 'verifie');
    assert.equal(d.reviewed_by, null);
    assert.ok(d.why.length > 10 && d.for_whom.length > 10 && d.foods_recommended.length > 10 && d.caution.length > 10);
    assert.ok(d.sources.length >= 1);
    for (const src of d.sources) {
      assert.match(src.pmid, /^\d+$/);
      assert.equal(src.url, `https://pubmed.ncbi.nlm.nih.gov/${src.pmid}/`);
      assert.ok(src.quote.length > 20);
    }
  }
});

test('filterDiets filtre correctement par catégorie', () => {
  assert.equal(filterDiets(diets, null).length, diets.length);
  for (const cat of DIET_CATEGORIES) {
    const filtered = filterDiets(diets, cat);
    assert.ok(filtered.length >= 1, `catégorie vide : ${cat}`);
    assert.ok(filtered.every(d => d.category === cat));
  }
});

test('le régime par groupe sanguin est documenté comme non validé scientifiquement', () => {
  const bt = diets.find(d => d.id === 'groupe_sanguin');
  assert.ok(bt, 'fiche groupe_sanguin introuvable');
  assert.equal(bt.category, 'idees_recues');
  assert.equal(bt.evidence_status, 'non_valide');
  const pmids = new Set(bt.sources.map(s => s.pmid));
  assert.ok(pmids.has('23697707'));
  assert.ok(pmids.has('24454746'));
});
