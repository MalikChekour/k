import React from 'react';
import { Linking, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { diets, plants } from '../bundle';
import { sourcesOf } from '../library';
import credits from '../data/credits.json';
import { C, EDU, SectionHeader, s } from './shared';

const METHOD = [
  'Chaque affirmation clinique sur les plantes est copiée mot pour mot depuis une monographie officielle (EMA, Comité des médicaments à base de plantes, ou monographies de l’OMS pour certaines plantes chinoises) et contrôlée automatiquement. Les monographies de l’OMS signalent quand aucun essai clinique contrôlé n’existe : la fiche le reprend.',
  'Les repères du module Régimes alimentaires s’appuient sur des publications indexées sur PubMed (PMID), dont les titres et extraits sont vérifiés automatiquement contre la base NCBI. Les régimes non validés par la science (comme le régime selon le groupe sanguin) sont signalés comme tels.',
  'Le moteur de sécurité est déterministe : il n’utilise aucune intelligence artificielle et ne conclut jamais « sans danger ». Une absence d’alerte signifie seulement qu’aucune alerte n’existe dans notre base.',
  'Les médicaments reconnus sont ceux de notre liste. Un nom inconnu rend l’évaluation incomplète.',
  'Les associations entre plantes ne sont pas évaluées. L’application ne calcule aucune posologie personnalisée : elle affiche les doses citées par l’EMA et compare une quantité saisie à cette fourchette.',
  'Les affirmations ne sont pas encore relues par un professionnel de santé : chaque fiche l’indique.',
  'Vos données (armoire, profil) restent sur ce téléphone, sans chiffrement particulier, et ne sont jamais envoyées.',
];

type Credit = { provider: string; author?: string | null; license: string; page_url: string };

export function About({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const insets = useSafeAreaInsets();
  const sources = sourcesOf(plants);
  const dietSources = diets.flatMap(d => d.sources.map(src => ({ dietFr: d.fr, ...src })));
  const photos = Object.entries(credits as Record<string, Credit>).map(([id, c]) => ({ id, fr: plants.find(p => p.id === id)?.fr ?? id, ...c }));
  return (
    <Modal visible={visible} animationType="slide" onRequestClose={onClose}>
      <View style={s.sheet}>
        <ScrollView contentContainerStyle={{ padding: 18, paddingTop: insets.top + 12, paddingBottom: 56 + insets.bottom, gap: 12 }}>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Fermer Sources et méthode"
            style={{ alignSelf: 'flex-start', minHeight: 42, justifyContent: 'center', backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 16 }}>
            <Text style={[s.close, { padding: 0 }]}>← Retour</Text>
          </Pressable>
          <Text style={s.h1} accessibilityRole="header">Sources et méthode</Text>
          <Text style={s.notice}>{EDU}</Text>

          <SectionHeader label="MÉTHODE" count={METHOD.length} />
          <View style={s.card}>
            {METHOD.map((m, i) => <Text key={i} style={s.muted}>• {m}</Text>)}
          </View>

          <SectionHeader label="DOCUMENTS OFFICIELS PLANTES" count={sources.length} />
          {sources.map(src => (
            <View key={src.url} style={s.claim}>
              <Text style={s.body}>{src.title}</Text>
              <Text style={s.muted}>Plante(s) : {src.plants.join(', ')}</Text>
              <Pressable onPress={() => Linking.openURL(src.url)} accessibilityRole="link" accessibilityLabel={`Ouvrir le document ${src.title}`}>
                <Text style={s.link}>Ouvrir le document officiel ↗</Text>
              </Pressable>
            </View>
          ))}

          <SectionHeader label="PUBLICATIONS PUBMED — RÉGIMES" count={dietSources.length} />
          {dietSources.map(src => (
            <View key={src.pmid} style={s.claim}>
              <Text style={s.body}>{src.title}</Text>
              <Text style={s.muted}>Fiche : {src.dietFr} · PMID {src.pmid}</Text>
              <Pressable onPress={() => Linking.openURL(src.url)} accessibilityRole="link" accessibilityLabel={`Ouvrir PubMed PMID ${src.pmid}`}>
                <Text style={s.link}>Ouvrir sur PubMed ↗</Text>
              </Pressable>
            </View>
          ))}

          <SectionHeader label="CRÉDITS PHOTOS" count={photos.length} />
          <View style={s.card}>
            <Text style={s.muted}>Photos botaniques sous licence libre d’usage (espèces validées à l’œil). Les illustrations éditoriales des bannières sont purement décoratives.</Text>
            {photos.map(p => (
              <Pressable key={p.id} onPress={() => Linking.openURL(p.page_url)} accessibilityRole="link" accessibilityLabel={`Photo de ${p.fr} par ${p.author ?? 'auteur inconnu'}`} style={{ minHeight: 40, justifyContent: 'center' }}>
                <Text style={s.muted}><Text style={{ color: C.ink }}>{p.fr}</Text> · {p.author ?? 'auteur inconnu'} · {p.license} · {p.provider} ↗</Text>
              </Pressable>
            ))}
          </View>

          <Text style={s.muted}>Hors périmètre pour l’instant : médecines traditionnelles chinoise et ayurvédique (aucune source vérifiée dans ce projet), et les plantes sans monographie EMA intégrée (une monographie = une plante, ajoutée par lots vérifiés).</Text>
        </ScrollView>
      </View>
    </Modal>
  );
}
