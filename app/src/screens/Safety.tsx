import React, { useRef, useState } from 'react';
import { Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { assess, normalize } from '../safety';
import type { Profile } from '../safety';
import { bundle, plants } from '../bundle';
import { F } from '../fonts';
import { UI_ART } from '../uiArt';
import { C, Chip, HeroBanner, SafetyReport, SectionHeader, VerdictBar, s } from './shared';
import { ProfileSummary } from './ProfileEditor';

/**
 * Vérificateur : le constat reste ÉPINGLÉ en haut de l'écran (toucher = revenir au détail).
 * Ordre de lecture : constat, ma sélection, détail des alertes, puis la liste pour ajouter des plantes.
 */
export function Safety({ profile, seed }: { profile: Profile; seed?: string[] }) {
  const [sel, setSel] = useState<string[]>(seed ?? []);
  const [q, setQ] = useState('');
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const r = assess(bundle, sel, profile);
  const toggle = (id: string) => setSel(sel.includes(id) ? sel.filter(x => x !== id) : [...sel, id]);
  const nq = normalize(q);
  const pool = plants.filter(p => !sel.includes(p.id) && (nq === '' || normalize(p.fr + ' ' + p.latin).includes(nq)));
  const chosen = sel.map(id => plants.find(p => p.id === id)).filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <View style={{ flex: 1 }}>
      {sel.length > 0 && (
        <View style={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: 4, backgroundColor: C.bg }}>
          <VerdictBar r={r} count={sel.length} onPress={() => ref.current?.scrollTo({ y: 0, animated: true })} />
        </View>
      )}
      <ScrollView ref={ref} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
        <HeroBanner
          compact
          image={UI_ART.safety}
          kicker="CONTRÔLE DÉTERMINISTE & GRATUIT"
          title="Vérificateur de sécurité"
          subtitle="Croise vos plantes avec votre profil local (médicaments, grossesse, contre-indications EMA)."
          stats={[`${bundle.rules.length} règles`, `${bundle.classes.length} classes`]}
        />

        <View style={s.card}>
          <ProfileSummary profile={profile} />
        </View>

        {sel.length === 0 ? (
          <View style={[s.card, { backgroundColor: C.cream }]}>
            <Text style={s.muted}>Choisissez une ou plusieurs plantes ci-dessous : le constat s’affiche en haut de l’écran et reste visible pendant que vous faites défiler.</Text>
          </View>
        ) : (
          <>
            <SectionHeader label="MA SÉLECTION (TOUCHER POUR RETIRER)" count={chosen.length} />
            <View style={s.wrap}>
              {chosen.map(p => <Chip key={p.id} label={p.fr} on onPress={() => toggle(p.id)} />)}
            </View>
            <SafetyReport r={r} />
          </>
        )}

        <SectionHeader label="AJOUTER UNE PLANTE" count={pool.length} />
        <View style={s.searchWrap}>
          <Text style={{ color: C.gold, fontSize: 16 }} accessibilityElementsHidden importantForAccessibility="no">{'\u2315'}</Text>
          <TextInput
            style={s.searchInput}
            value={q}
            onChangeText={setQ}
            placeholder="Rechercher une plante…"
            placeholderTextColor={C.muted}
            accessibilityLabel="Rechercher une plante à vérifier"
            autoCorrect={false}
          />
          {q.length > 0 && (
            <Pressable onPress={() => setQ('')} hitSlop={8} accessibilityRole="button" accessibilityLabel="Effacer la recherche"
              style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: C.soft, alignItems: 'center', justifyContent: 'center' }}>
              <Text style={{ color: C.ink, fontFamily: F.bold, fontSize: 13 }}>×</Text>
            </Pressable>
          )}
        </View>
        <View style={s.wrap}>
          {pool.map(p => <Chip key={p.id} label={p.fr} on={false} onPress={() => toggle(p.id)} />)}
        </View>
        {pool.length === 0 && <Text style={s.muted}>Aucune plante ne correspond.</Text>}
      </ScrollView>
    </View>
  );
}
