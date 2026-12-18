import React, { useState } from 'react';
import { Image, Pressable, ScrollView, Text, TextInput, View } from 'react-native';

import type { PlantData } from '../safety';
import { bundle, plants } from '../bundle';
import { RUBRICS, filterPlants, plantIdsForGroupQuery, plantIdsForSymptomQuery } from '../library';
import type { Rubric } from '../library';
import { styleFor } from '../plantStyle';
import { F } from '../fonts';
import { PLANT_PHOTOS } from '../plantPhotos';
import { UI_ART } from '../uiArt';
import { Bloom } from './Bloom';
import { C, Chip, HeroBanner, SectionHeader, Tap, s } from './shared';

/** Liste des plantes : bannière éditoriale, recherche rapide, filtres horizontaux et grille 2 colonnes bien cadrée. */
export function Library({ onOpen, favorites, onToggleFav, writable }: {
  onOpen: (p: PlantData) => void; favorites: string[]; onToggleFav: (id: string) => void; writable: boolean;
}) {
  const [q, setQ] = useState('');
  const [rubric, setRubric] = useState<Rubric | null>(null);
  const [family, setFamily] = useState<string | null>(null);
  const groups = bundle.groups ?? [];
  const activeGroup = groups.find(g => g.id === family) ?? null;
  const via = new Set([...plantIdsForSymptomQuery(bundle, bundle.usages, q), ...plantIdsForGroupQuery(groups, q)]);
  const list = filterPlants(plants, q, rubric, via, activeGroup ? activeGroup.plants : null);

  return (
    <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <HeroBanner
        image={UI_ART.library}
        kicker="HERBIER SOURCÉ"
        title={'Que cherchez-vous\naujourd’hui ?'}
        subtitle={`${plants.length} plantes, chacune appuyée sur un extrait exact d’un document officiel.`}
        stats={[
          `${plants.length} plantes`,
          `${bundle.infusions.length} infusions EMA`,
          `${bundle.rules.length} règles sécurité`,
        ]}
      />

      <View style={s.searchWrap}>
        <Text style={{ color: C.gold, fontSize: 16 }} accessibilityElementsHidden importantForAccessibility="no">{'\u2315'}</Text>
        <TextInput
          style={s.searchInput}
          value={q}
          onChangeText={setQ}
          placeholder="Camomille, Di Huang, sommeil, digestion…"
          placeholderTextColor={C.muted}
          accessibilityLabel="Rechercher une plante"
          autoCorrect={false}
        />
        {q.length > 0 && (
          <Pressable onPress={() => setQ('')} hitSlop={8} accessibilityRole="button" accessibilityLabel="Effacer la recherche"
            style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}>
            <Text style={{ color: C.ink, fontFamily: F.bold, fontSize: 13 }}>×</Text>
          </Pressable>
        )}
      </View>

      <View style={{ gap: 8 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 18 }}>
          <Chip label="Toutes" on={rubric === null && family === null} onPress={() => { setRubric(null); setFamily(null); }} />
          {groups.map(g => (
            <Chip key={g.id} label={g.fr} on={family === g.id} onPress={() => setFamily(family === g.id ? null : g.id)} />
          ))}
        </ScrollView>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 18 }}>
          {RUBRICS.map(r => (
            <Chip key={r.id} label={r.fr} on={rubric === r.id} onPress={() => setRubric(rubric === r.id ? null : r.id)} />
          ))}
        </ScrollView>
      </View>

      {activeGroup && (
        <View style={{ backgroundColor: C.soft, borderRadius: 18, padding: 14, borderWidth: 1, borderColor: C.line, gap: 4 }}>
          <Text style={s.tag}>FAMILLE : {activeGroup.fr}</Text>
          <Text style={s.warn}>{activeGroup.note}</Text>
        </View>
      )}

      <SectionHeader label="RÉSULTATS DE L’HERBIER" count={list.length} />

      {list.length === 0 && (
        <View style={s.card}>
          <Text style={s.h2}>Aucune plante trouvée</Text>
          <Text style={s.muted}>Aucune plante ne correspond à ces critères. Essayez un autre mot-clé ou réinitialisez les filtres.</Text>
        </View>
      )}

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
        {list.map(p => {
          const st = styleFor(p);
          const fav = favorites.includes(p.id);
          const photo = PLANT_PHOTOS[p.id];
          return (
            <View key={p.id} style={{ width: '48.2%' }}>
              <Tap
                onPress={() => onOpen(p)}
                accessibilityRole="button"
                accessibilityLabel={`Ouvrir la fiche ${p.fr}`}
                style={{
                  backgroundColor: C.card,
                  borderRadius: 22,
                  overflow: 'hidden',
                  borderWidth: 1,
                  borderColor: C.border,
                }}
              >
                <View style={{ height: 140, width: '100%', backgroundColor: st.tint, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                  {photo
                    ? <Image source={photo} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
                    : <Bloom st={st} size={86} />}
                  <View style={{ position: 'absolute', top: 10, left: 10, width: 10, height: 10, borderRadius: 5, backgroundColor: st.color, borderWidth: 1.5, borderColor: '#FFFFFF' }} />
                </View>
                <View style={{ paddingHorizontal: 11, paddingVertical: 10, minHeight: 74, justifyContent: 'center', borderTopWidth: 1, borderTopColor: C.border, gap: 2 }}>
                  <Text style={[s.h2, { fontSize: 16, lineHeight: 20 }]} numberOfLines={2}>{p.fr}</Text>
                  <Text style={[s.latin, { fontSize: 12 }]} numberOfLines={1}>{p.latin}</Text>
                </View>
              </Tap>
              <Pressable
                onPress={() => writable && onToggleFav(p.id)}
                hitSlop={8}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: fav }}
                accessibilityLabel={fav ? `Retirer ${p.fr} de mon armoire` : `Ajouter ${p.fr} à mon armoire`}
                style={{ position: 'absolute', top: 4, right: 4, width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
              >
                <View style={{
                  width: 30,
                  height: 30,
                  borderRadius: 15,
                  backgroundColor: fav ? C.gold : '#FFF8EAEB',
                  borderWidth: 1,
                  borderColor: fav ? C.gold : C.line,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <Text style={{ fontSize: 15, fontFamily: F.title, color: fav ? '#FFFFFF' : C.ink }}>{fav ? '✓' : '+'}</Text>
                </View>
              </Pressable>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}
