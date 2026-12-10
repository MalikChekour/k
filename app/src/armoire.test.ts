import test from 'node:test';
import assert from 'node:assert/strict';
import {
  activeProfile,
  addProfile,
  EMPTY_ARMOIRE,
  MAX_PROFILES,
  parseArmoire,
  removeProfile,
  sanitize,
  selectProfile,
  toggleFavorite,
  updateActiveProfile,
} from './armoire.ts';

test('stockage absent ou illisible = armoire vide, sans exception', () => {
  assert.deepEqual(parseArmoire(null), EMPTY_ARMOIRE);
  assert.deepEqual(parseArmoire('{pas du json'), EMPTY_ARMOIRE);
  assert.deepEqual(parseArmoire('42'), EMPTY_ARMOIRE);
});

test('valeurs corrompues écartées : indicateurs non booléens, âge absurde, drapeaux inconnus', () => {
  const a = sanitize({ favorites: ['a', 3, null], profile: { pregnant: 'oui', ageYears: -4, flags: ['drives', 'inconnu'], meds: ['warfarine', 7] } });
  assert.deepEqual(a.favorites, ['a']);
  assert.equal(a.profile.pregnant, false);
  assert.equal(a.profile.ageYears, null);
  assert.deepEqual(a.profile.flags, ['drives']);
  assert.deepEqual(a.profile.meds, ['warfarine']);
  assert.equal(a.profiles.length, 1);
  assert.equal(a.activeProfileId, 'moi');
});

test('bascule d un favori : ajout puis retrait', () => {
  const a1 = toggleFavorite(EMPTY_ARMOIRE, 'valeriana_officinalis');
  assert.deepEqual(a1.favorites, ['valeriana_officinalis']);
  assert.deepEqual(toggleFavorite(a1, 'valeriana_officinalis').favorites, []);
});

test('aller-retour JSON conserve le profil et les profils familiaux', () => {
  const a = sanitize({ favorites: ['ginkgo_biloba'], profile: { pregnant: true, ageYears: 34, meds: ['Warfarine 5 mg'], flags: ['bleeding_disorder'] } });
  assert.deepEqual(parseArmoire(JSON.stringify(a)), a);
});

test('C2 : profils familiaux locaux (ajout, bascule, édition, suppression, plafond et protection du dernier profil)', () => {
  let a = addProfile(EMPTY_ARMOIRE, 'Enfant 8 ans');
  assert.equal(a.profiles.length, 2);
  assert.equal(activeProfile(a).name, 'Enfant 8 ans');
  a = updateActiveProfile(a, { ...a.profile, ageYears: 8 });
  assert.equal(a.profile.ageYears, 8);

  // Bascule sur "Moi" : l'âge repasse à null
  a = selectProfile(a, 'moi');
  assert.equal(activeProfile(a).name, 'Moi');
  assert.equal(a.profile.ageYears, null);

  // Aller-retour JSON préserve les 2 profils et le profil actif
  const roundtrip = parseArmoire(JSON.stringify(a));
  assert.deepEqual(roundtrip, a);

  // Plafond à MAX_PROFILES
  let full = a;
  for (let i = 0; i < 10; i++) full = addProfile(full, `Membre ${i}`);
  assert.equal(full.profiles.length, MAX_PROFILES);

  // Suppression d'un profil puis protection du dernier profil restant
  const enfantId = a.profiles[1].id;
  const afterDel = removeProfile(selectProfile(a, enfantId), enfantId);
  assert.equal(afterDel.profiles.length, 1);
  assert.equal(afterDel.activeProfileId, 'moi');
  assert.equal(removeProfile(afterDel, 'moi').profiles.length, 1);
});
