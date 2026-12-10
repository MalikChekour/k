export type DietCategory = 'cardiovasculaire' | 'metabolique' | 'digestif' | 'vegetal' | 'idees_recues';
export type DietEvidenceStatus = 'documente' | 'indication_specifique' | 'non_valide';

export type DietSource = {
  pmid: string;
  title: string;
  url: string;
  quote: string;
};

export type Diet = {
  id: string;
  fr: string;
  category: DietCategory;
  evidence_status: DietEvidenceStatus;
  why: string;
  for_whom: string;
  foods_recommended: string;
  caution: string;
  status: string;
  reviewed_by?: string | null;
  sources: DietSource[];
};

export const DIET_CATEGORY_LABEL: Record<DietCategory, string> = {
  cardiovasculaire: 'Cardiovasculaire',
  metabolique: 'Métabolique',
  digestif: 'Digestif',
  vegetal: 'Végétal',
  idees_recues: 'Idées reçues',
};

export const DIET_CATEGORIES: DietCategory[] = [
  'cardiovasculaire',
  'metabolique',
  'digestif',
  'vegetal',
  'idees_recues',
];

export const EVIDENCE_LABEL: Record<DietEvidenceStatus, string> = {
  documente: 'Étudié en clinique',
  indication_specifique: 'Indication médicale ciblée',
  non_valide: 'Non validé scientifiquement',
};

export function filterDiets(diets: Diet[], category: DietCategory | null): Diet[] {
  if (!category) return diets;
  return diets.filter(d => d.category === category);
}
