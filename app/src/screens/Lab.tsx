import React, { useState } from 'react';
import { ScrollView, Text, TextInput, View } from 'react-native';
import { tincture } from '../tincture';
import { compareToRange, RANGE_TEXT } from '../infusion';
import { bundle, plants } from '../bundle';
import { F } from '../fonts';
import { UI_ART } from '../uiArt';
import { C, Chip, HeroBanner, SectionHeader, Source, s } from './shared';

/** Infusion : compare une dose saisie à la dose unitaire citée par l'EMA. Ne compose rien et ne calcule aucun pourcentage. */
function InfusionCalc() {
  const infusions = bundle.infusions;
  const [idx, setIdx] = useState(0);
  const [g, setG] = useState('');
  if (infusions.length === 0) return <Text style={s.muted}>Aucune dose d’infusion dans notre base.</Text>;
  const inf = infusions[idx];
  const plant = plants.find(p => p.id === inf.plant);
  const claim = plant?.claims.find(c => c.id === inf.claim);
  const status = compareToRange(parseFloat(g.replace(',', '.')), inf.min_g, inf.max_g);
  const range = inf.min_g === inf.max_g ? `${inf.min_g} g` : `${inf.min_g} à ${inf.max_g} g`;
  const chipLabel = (plantId: string, fullLabel: string) => {
    const base = plants.find(p => p.id === plantId)?.fr ?? fullLabel.split(' : ')[0];
    return fullLabel.includes('enfants') ? `${base} (enfants)` : base;
  };
  return (
    <View style={{ gap: 12 }}>
      <SectionHeader label="INFUSION (TISANE) : DOSE UNITAIRE EMA" count={infusions.length} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 20 }}>
        {infusions.map((x, i) => <Chip key={x.claim} label={chipLabel(x.plant, x.label)} on={i === idx} onPress={() => setIdx(i)} />)}
      </ScrollView>
      <View style={s.card}>
        <Text style={s.muted}>{inf.label}</Text>
        <View style={s.row}>
          <Text style={s.body}>Plante sèche (g)</Text>
          <TextInput style={s.input} value={g} onChangeText={setG} keyboardType="decimal-pad" placeholder="ex. 2" placeholderTextColor={C.muted} accessibilityLabel="Quantité de plante sèche en grammes" />
        </View>
        <View style={{ backgroundColor: status === 'au_dessus' ? C.soft : C.cream, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: C.line, gap: 4 }}>
          <Text style={s.tag}>FOURCHETTE EMA</Text>
          <Text style={s.h2}>{range} dans {inf.water_ml} mL d’eau bouillante</Text>
          <Text style={status === 'au_dessus' ? s.warn : s.body} accessibilityLiveRegion="polite">{RANGE_TEXT[status]}</Text>
        </View>
        {claim && <Source quote={claim.quote} url={claim.url} source={claim.source} reviewed={!!claim.reviewed_by} />}
      </View>
    </View>
  );
}

function TinctureCalc() {
  const [g, setG] = useState('50');
  const [r, setR] = useState('5');
  const [t, setT] = useState('45');
  const out = tincture(parseFloat(g.replace(',', '.')), parseFloat(r.replace(',', '.')), parseFloat(t.replace(',', '.')));
  const field = (label: string, v: string, set: (x: string) => void) => (
    <View style={s.row}>
      <Text style={s.body}>{label}</Text>
      <TextInput style={s.input} value={v} onChangeText={set} keyboardType="decimal-pad" accessibilityLabel={label} />
    </View>
  );
  return (
    <View style={{ gap: 12 }}>
      <SectionHeader label="TEINTURE MÈRE : DILUTION THÉORIQUE" />
      <View style={s.card}>
        {field('Plante sèche (g)', g, setG)}
        {field('Ratio 1 : N', r, setR)}
        {field('Alcool final (% vol)', t, setT)}
        <View style={{ backgroundColor: C.cream, borderRadius: 16, padding: 14, borderWidth: 1, borderColor: C.line, gap: 6 }}>
          {out ? (
            <>
              <Text style={s.tag}>RÉSULTAT THÉORIQUE</Text>
              <Text style={s.h2}>Solvant total : {out.solventMl} mL</Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <View style={{ flex: 1, backgroundColor: C.card, borderRadius: 12, padding: 10, borderWidth: 1, borderColor: C.border }}>
                  <Text style={s.muted}>Alcool 96 %</Text>
                  <Text style={{ color: C.ink, fontFamily: F.title, fontSize: 18 }}>{out.alcoholMl} mL</Text>
                </View>
                <View style={{ flex: 1, backgroundColor: C.card, borderRadius: 12, padding: 10, borderWidth: 1, borderColor: C.border }}>
                  <Text style={s.muted}>Eau</Text>
                  <Text style={{ color: C.ink, fontFamily: F.title, fontSize: 18 }}>{out.waterMl} mL</Text>
                </View>
              </View>
            </>
          ) : (
            <Text style={s.warn}>Valeurs invalides (alcool final ≤ 96 %).</Text>
          )}
        </View>
        <Text style={s.muted}>
          Calcul de dilution théorique, contraction de volume ignorée. Le ratio et la force d’extraction dépendent de la monographie de chaque plante.
        </Text>
      </View>
    </View>
  );
}

/** Laboratoire : infusion (doses EMA citées) et teinture-mère (dilution théorique). */
export function Lab() {
  return (
    <ScrollView contentContainerStyle={s.pad} keyboardShouldPersistTaps="handled">
      <HeroBanner
        compact
        image={UI_ART.lab}
        kicker="PRÉPARATIONS & MESURES"
        title="Laboratoire"
        subtitle="Comparez une dose de tisane aux fourchettes EMA et calculez une dilution théorique."
        stats={[`${bundle.infusions.length} infusions EMA`, 'Teinture mère']}
      />
      <InfusionCalc />
      <TinctureCalc />
    </ScrollView>
  );
}
