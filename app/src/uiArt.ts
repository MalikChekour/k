import type { ImageSourcePropType } from 'react-native';

/**
 * Illustrations éditoriales botaniques (style « Étal de marché », générées par Nano Banana)
 * pour les bannières d'écran. Les photos botaniques d'identification des plantes restent
 * séparées dans plantPhotos.ts (100/100 validées à l'œil).
 */
export const UI_ART: Record<'library' | 'mix' | 'safety' | 'armoire' | 'lab' | 'diets', ImageSourcePropType> = {
  library: require('../assets/ui/hero-library.jpg'),
  mix: require('../assets/ui/hero-mix.jpg'),
  safety: require('../assets/ui/hero-safety.jpg'),
  armoire: require('../assets/ui/hero-armoire.jpg'),
  lab: require('../assets/ui/hero-lab.jpg'),
  diets: require('../assets/ui/hero-diets.jpg'),
};
