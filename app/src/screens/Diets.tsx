import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { diets } from '../bundle';
import {
  DIET_CATEGORIES,
  DIET_CATEGORY_LABEL,
  EVIDENCE_LABEL,
  filterDiets,
  type DietCategory,
  type DietEvidenceStatus,
} from '../diets';
import { UI_ART } from '../uiArt';
import { C, Chip, EDU, HeroBanner, Reveal, Source, s } from './shared';

const EVIDENCE_COLOR: Record<DietEvidenceStatus, string> = {
  documente: C.green,
  indication_specifique: C.amber,
  non_valide: C.red,
};

export function Diets({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const [cat, setCat] = useState<DietCategory | null>(null);
  const shown = filterDiets(diets, cat);

  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={s.sheet}>
        <ScrollView contentContainerStyle={{ padding: 18, paddingTop: insets.top + 12, paddingBottom: 56 + insets.bottom, gap: 14 }}>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Fermer Régimes alimentaires"
            style={{ alignSelf: 'flex-start', minHeight: 42, justifyContent: 'center', backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 16 }}>
            <Text style={[s.close, { padding: 0 }]}>← Retour</Text>
          </Pressable>

          <HeroBanner
            image={UI_ART.diets}
            kicker="NUTRITION SOURCÉE PUBMED"
            title="Régimes alimentaires"
            subtitle="Repères sourcés sur les principaux régimes étudiés en clinique, ainsi que le point scientifique sur le régime par groupe sanguin (non validé)."
            stats={[`${diets.length} fiches`, 'Sources PubMed vérifiées']}
          />

          <Text style={s.notice}>{EDU}</Text>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 20 }}>
            <Chip label={`Tous (${diets.length})`} on={cat === null} onPress={() => setCat(null)} />
            {DIET_CATEGORIES.map(c => (
              <Chip key={c} label={DIET_CATEGORY_LABEL[c]} on={cat === c} onPress={() => setCat(cat === c ? null : c)} />
            ))}
          </ScrollView>

          {shown.map((d, i) => {
            const color = EVIDENCE_COLOR[d.evidence_status];
            const strong = d.evidence_status === 'non_valide';
            return (
              <Reveal key={d.id} i={i}>
                <View style={[s.claim, { borderTopWidth: 4, borderTopColor: color }]}>
                  <View style={s.row}>
                    <Text style={s.tag}>{DIET_CATEGORY_LABEL[d.category].toUpperCase()}</Text>
                    <View style={[s.badge, strong ? { backgroundColor: color } : { backgroundColor: color + '1F' }]}>
                      <Text style={[s.badgeTxt, { color: strong ? '#FFFFFF' : color }]}>{EVIDENCE_LABEL[d.evidence_status]}</Text>
                    </View>
                  </View>
                  <Text style={s.h2}>{d.fr}</Text>
                  <View style={{ gap: 3 }}>
                    <Text style={s.tag}>POURQUOI</Text>
                    <Text style={s.body}>{d.why}</Text>
                  </View>
                  <View style={{ gap: 3 }}>
                    <Text style={s.tag}>POUR QUI</Text>
                    <Text style={s.body}>{d.for_whom}</Text>
                  </View>
                  <View style={{ gap: 3 }}>
                    <Text style={s.tag}>ALIMENTATION RECOMMANDÉE</Text>
                    <Text style={s.body}>{d.foods_recommended}</Text>
                  </View>
                  <View style={{ backgroundColor: C.cream, borderRadius: 14, padding: 12, borderWidth: 1, borderColor: C.line, gap: 3 }}>
                    <Text style={s.tag}>PRÉCAUTIONS ET LIMITES</Text>
                    <Text style={s.muted}>{d.caution}</Text>
                  </View>
                  {d.sources.map(src => (
                    <Source
                      key={src.pmid}
                      quote={src.quote}
                      url={src.url}
                      source={`PubMed PMID ${src.pmid} — ${src.title}`}
                      reviewed={!!d.reviewed_by}
                    />
                  ))}
                </View>
              </Reveal>
            );
          })}
        </ScrollView>
      </View>
    </Modal>
  );
}
