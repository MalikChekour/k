import React, { useMemo, useRef, useState } from 'react';

import { Linking, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { assess } from '../safety';
import type { Profile } from '../safety';
import { bundle, plants } from '../bundle';
import { plantsForUsage } from '../usages';
import { styleFor } from '../plantStyle';
import { UI_ART } from '../uiArt';
import { Chip, C, HeroBanner, SafetyReport, SectionHeader, Source, VerdictBar, s } from './shared';
import { ProfileSummary } from './ProfileEditor';

/** Mélange par symptôme. Le contrôle de sécurité tourne à chaque modification et reste épinglé en haut. */
export function Mix({ profile }: { profile: Profile }) {
  const [cat, setCat] = useState<string>(bundle.usages[0]?.id ?? '');
  const [mix, setMix] = useState<Record<string, string>>({});
  const ref = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const selected = Object.keys(mix);
  const hits = useMemo(() => plantsForUsage(bundle, bundle.usages, cat), [cat]);
  const report = assess(bundle, selected, profile);
  const toggle = (id: string) => setMix(m => {
    const n = { ...m };
    if (id in n) delete n[id]; else n[id] = '';
    return n;
  });
  const grams = (id: string) => parseFloat((mix[id] ?? '').replace(',', '.'));
  const totalRaw = selected.reduce((sum, id) => sum + (Number.isFinite(grams(id)) ? grams(id) : 0), 0);
  const total = Math.round(totalRaw * 100) / 100;
  const dose = (plantId: string) => bundle.infusions.find(i => i.plant === plantId);

  return (
    <View style={{ flex: 1 }}>
      {selected.length > 0 && (
        <View style={{ paddingHorizontal: 18, paddingTop: 10, paddingBottom: 4, backgroundColor: C.bg }}>
          <VerdictBar r={report} count={selected.length} onPress={() => ref.current?.scrollTo({ y: 0, animated: true })} />
        </View>
      )}
      <ScrollView ref={ref} contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
        <HeroBanner
          compact
          image={UI_ART.mix}
          kicker="COMPOSITION & TISANES"
          title="Mélange par symptôme"
          subtitle="La sécurité est vérifiée automatiquement à chaque ajout."
          stats={[`${bundle.usages.length} usages`, `${selected.length} choisie${selected.length > 1 ? 's' : ''}`]}
        />

        <SectionHeader label="VOTRE MÉLANGE : SÉCURITÉ AUTOMATIQUE" count={selected.length} />
        <View style={s.card}>
          <ProfileSummary profile={profile} />
        </View>
        {selected.length === 0 ? (
          <View style={[s.card, { backgroundColor: C.cream }]}>
            <Text style={s.muted}>Ajoutez une plante ci-dessous : le contrôle de sécurité s’affiche aussitôt.</Text>
          </View>
        ) : (
          <>
            <SafetyReport r={report} />
            {selected.map(id => {
              const pl = plants.find(p => p.id === id);
              const d = dose(id);
              return (
                <View key={id} style={s.card}>
                  <View style={s.row}>
                    <Text style={s.h2}>{pl?.fr ?? id}</Text>
                    <Pressable onPress={() => toggle(id)} accessibilityRole="button" accessibilityLabel={`Retirer ${pl?.fr ?? id} du mélange`} style={{ minHeight: 44, justifyContent: 'center' }}>
                      <Text style={s.link}>Retirer</Text>
                    </Pressable>
                  </View>
                  <View style={s.row}>
                    <Text style={s.body}>Quantité (g)</Text>
                    <TextInput
                      style={s.input}
                      value={mix[id]}
                      onChangeText={t => setMix(m => ({ ...m, [id]: t }))}
                      keyboardType="decimal-pad"
                      accessibilityLabel={`Quantité de ${pl?.fr ?? id} en grammes`}
                    />
                  </View>
                  {d && (
                    <View style={{ backgroundColor: C.cream, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: C.line, gap: 4 }}>
                      <Text style={s.muted}>{d.label} : {d.min_g}{d.max_g !== d.min_g ? `–${d.max_g}` : ''} g dans {d.water_ml} mL (dose unitaire citée par l’EMA)</Text>
                      <Pressable onPress={() => { const c = pl?.claims.find(x => x.id === d.claim); if (c) Linking.openURL(c.url); }} accessibilityRole="link" accessibilityLabel="Ouvrir la source de la dose">
                        <Text style={s.link}>Voir la source ↗</Text>
                      </Pressable>
                    </View>
                  )}
                </View>
              );
            })}
            <Text style={s.muted}>Total saisi : {total} g (somme de vos quantités). Aucune proportion n’est recommandée par l’application.</Text>
          </>
        )}

        <SectionHeader label="CHOISIR PAR USAGE (INDICATIONS EMA)" count={hits.length} />
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 20 }}>
          {bundle.usages.map(u => <Chip key={u.id} label={u.fr} on={cat === u.id} onPress={() => setCat(u.id)} />)}
        </ScrollView>
        {hits.length === 0 && <Text style={s.muted}>Aucune plante de notre base pour cet usage.</Text>}
        {hits.map(h => (
          <View key={h.claimId} style={[s.card, { borderTopWidth: 5, borderTopColor: styleFor({ id: h.plantId, part: '' }).color }]}>
            <Text style={s.h2}>{h.plantFr}</Text>
            <Text style={s.latin}>{h.latin}</Text>
            <Text style={s.body}>{h.statement}</Text>
            <Source quote={h.quote} url={h.url} source={h.source} />
            <View style={{ alignSelf: 'flex-start', marginTop: 4 }}>
              <Chip label={mix[h.plantId] !== undefined ? `Dans le mélange : ${h.plantFr}` : `Ajouter ${h.plantFr}`} on={mix[h.plantId] !== undefined} onPress={() => toggle(h.plantId)} />
            </View>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}
