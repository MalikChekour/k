import type { Profile } from './safety.ts';

export type NamedProfile = { id: string; name: string; profile: Profile };

/** Contenu de l'armoire, stocké UNIQUEMENT sur le téléphone (stockage local NON chiffré). */
export type Armoire = {
  favorites: string[];
  profile: Profile;
  profiles: NamedProfile[];
  activeProfileId: string;
};

export const EMPTY_PROFILE: Profile = { pregnant: false, lactating: false, ageYears: null, flags: [], meds: [] };
export const MAX_PROFILES = 6;
const DEFAULT_PROFILE_ID = 'moi';
const DEFAULT_PROFILE_NAME = 'Moi';

export const EMPTY_ARMOIRE: Armoire = {
  favorites: [],
  profile: EMPTY_PROFILE,
  profiles: [{ id: DEFAULT_PROFILE_ID, name: DEFAULT_PROFILE_NAME, profile: EMPTY_PROFILE }],
  activeProfileId: DEFAULT_PROFILE_ID,
};

const FLAG_IDS = ['asteraceae_allergy', 'salicylate_allergy', 'bleeding_disorder', 'biliary_disease', 'fluid_restriction', 'drives', 'plant_allergy', 'gastric_ulcer', 'kidney_disease', 'hypertension', 'liver_disease', 'cardiovascular_disease', 'hypokalaemia', 'digestive_disease'];
const MAX_MEDS = 30;
const MAX_LEN = 80;
const MAX_NAME = 40;

function strList(x: unknown, max: number): string[] {
  if (!Array.isArray(x)) return [];
  return x.filter((v): v is string => typeof v === 'string').map(v => v.trim().slice(0, MAX_LEN)).filter(Boolean).slice(0, max);
}

function sanitizeProfile(raw: unknown): Profile {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const age = typeof p.ageYears === 'number' && Number.isFinite(p.ageYears) && p.ageYears >= 0 && p.ageYears < 130 ? Math.floor(p.ageYears) : null;
  return {
    pregnant: p.pregnant === true,
    lactating: p.lactating === true,
    ageYears: age,
    flags: strList(p.flags, FLAG_IDS.length).filter(f => FLAG_IDS.includes(f)),
    meds: strList(p.meds, MAX_MEDS),
  };
}

function slugId(name: string, used: Set<string>): string {
  const base = name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'profil';
  let cand = base.slice(0, 24);
  let n = 2;
  while (used.has(cand)) { cand = `${base.slice(0, 20)}_${n++}`; }
  return cand;
}

/** Nettoie tout ce qui vient du stockage : une donnée corrompue ne doit jamais faire planter l'app. */
export function sanitize(x: unknown): Armoire {
  if (!x || typeof x !== 'object') return EMPTY_ARMOIRE;
  const o = x as Record<string, unknown>;
  const favorites = strList(o.favorites, 200);

  let profiles: NamedProfile[] = [];
  if (Array.isArray(o.profiles)) {
    const seen = new Set<string>();
    for (const item of o.profiles) {
      if (!item || typeof item !== 'object') continue;
      const r = item as Record<string, unknown>;
      const name = typeof r.name === 'string' && r.name.trim() ? r.name.trim().slice(0, MAX_NAME) : DEFAULT_PROFILE_NAME;
      const rawId = typeof r.id === 'string' && r.id.trim() ? r.id.trim().slice(0, 32) : slugId(name, seen);
      if (seen.has(rawId)) continue;
      seen.add(rawId);
      profiles.push({ id: rawId, name, profile: sanitizeProfile(r.profile) });
      if (profiles.length >= MAX_PROFILES) break;
    }
  }
  if (profiles.length === 0) {
    profiles = [{ id: DEFAULT_PROFILE_ID, name: DEFAULT_PROFILE_NAME, profile: sanitizeProfile(o.profile) }];
  }
  const wantedId = typeof o.activeProfileId === 'string' ? o.activeProfileId : profiles[0].id;
  const active = profiles.find(p => p.id === wantedId) ?? profiles[0];
  return { favorites, profile: active.profile, profiles, activeProfileId: active.id };
}

export function parseArmoire(raw: string | null | undefined): Armoire {
  if (!raw) return EMPTY_ARMOIRE;
  try { return sanitize(JSON.parse(raw)); } catch { return EMPTY_ARMOIRE; }
}

export function toggleFavorite(a: Armoire, plantId: string): Armoire {
  const has = a.favorites.includes(plantId);
  return { ...a, favorites: has ? a.favorites.filter(x => x !== plantId) : [...a.favorites, plantId] };
}

export function activeProfile(a: Armoire): NamedProfile {
  return a.profiles.find(p => p.id === a.activeProfileId) ?? a.profiles[0];
}

export function selectProfile(a: Armoire, id: string): Armoire {
  const found = a.profiles.find(p => p.id === id);
  if (!found) return a;
  return { ...a, activeProfileId: found.id, profile: found.profile };
}

export function updateActiveProfile(a: Armoire, profile: Profile): Armoire {
  const clean = sanitizeProfile(profile);
  const profiles = a.profiles.map(p => p.id === a.activeProfileId ? { ...p, profile: clean } : p);
  return { ...a, profile: clean, profiles };
}

export function addProfile(a: Armoire, rawName: string): Armoire {
  const name = rawName.trim().slice(0, MAX_NAME);
  if (!name || a.profiles.length >= MAX_PROFILES) return a;
  const used = new Set(a.profiles.map(p => p.id));
  const created: NamedProfile = { id: slugId(name, used), name, profile: EMPTY_PROFILE };
  return { ...a, profiles: [...a.profiles, created], activeProfileId: created.id, profile: created.profile };
}

export function removeProfile(a: Armoire, id: string): Armoire {
  if (a.profiles.length <= 1) return a;
  const profiles = a.profiles.filter(p => p.id !== id);
  if (profiles.length === a.profiles.length) return a;
  const nextActive = profiles.find(p => p.id === a.activeProfileId) ?? profiles[0];
  return { ...a, profiles, activeProfileId: nextActive.id, profile: nextActive.profile };
}
