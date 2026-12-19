import React from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import type { Assessment, Alert as SafetyAlert } from '../safety';
import { severityLabel } from '../library';
import { F } from '../fonts';

// Direction : l'étal du marché. Crème chaud, vert profond pour l'encre, corail et safran pour la bonne humeur,
// une couleur propre à chaque plante. Mots clés en gras, extraits officiels repliés (un toucher pour les lire).
// Les noms de clés historiques (green, gold…) sont conservés pour les écrans : seules les valeurs ont changé.
export const C = {
  bg: '#FFF8EA', cream: '#FCF6E8', card: '#FFFFFF', line: '#EADFC9', border: '#EDE2CC',
  ink: '#17382F', text: '#17382F', body: '#2B3B35', muted: '#5F6D66',
  gold: '#C8402A', green: '#2F7D4F', sage: '#E7F2EA', amber: '#965800', red: '#B3261E',
  grey: '#5F6D66', rule: '#D9CDB4', sun: '#F5B731', soft: '#FFE9C7',
};
export const SEV_COLOR: Record<string, string> = {
  contraindiquee: C.red, majeure: C.red, moderee: C.amber, precaution: C.amber, donnees_absentes: C.grey, aucune_rapportee: C.grey,
};
export const EDU = 'Information éducative, non médicale. Ne remplace pas l’avis d’un pharmacien ou d’un médecin.';

/** Bouton réactif sans blocage d'animation lors des défilements Android. */
export function Tap({ onPress, style, children, ...rest }: React.ComponentProps<typeof Pressable> & { children?: React.ReactNode }) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [style as object, pressed && { opacity: 0.88, transform: [{ scale: 0.985 }] }]}
      {...rest}
    >
      {children}
    </Pressable>
  );
}

/** Conservation de l'export pour compatibilité ; rendu immédiat pour éviter tout clignotement au filtrage. */
export function Reveal({ children }: { i?: number; children: React.ReactNode }) {
  return <>{children}</>;
}

/** Bannière éditoriale illustrée : ratio 2:1 sans recadrage, ou version horizontale compacte pour les écrans d'outils. */
export function HeroBanner({
  image, kicker, title, subtitle, stats, compact = false,
}: {
  image: ImageSourcePropType;
  kicker?: string;
  title: string;
  subtitle?: string;
  stats?: string[];
  compact?: boolean;
}) {
  if (compact) {
    return (
      <View style={s.heroCompact}>
        <View style={s.heroCompactBody}>
          {kicker ? <Text style={s.tag}>{kicker}</Text> : null}
          <Text style={[s.h2, { fontSize: 21, lineHeight: 25 }]} accessibilityRole="header">{title}</Text>
          {subtitle ? <Text style={s.muted} numberOfLines={3}>{subtitle}</Text> : null}
          {stats && stats.length > 0 ? (
            <View style={s.statRow}>
              {stats.map((st, idx) => (
                <View key={idx} style={s.statPill}>
                  <Text style={s.statTxt}>{st}</Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
        <View style={s.heroCompactMedia}>
          <Image source={image} style={s.heroCompactImg} resizeMode="contain" accessibilityElementsHidden importantForAccessibility="no" />
        </View>
      </View>
    );
  }
  return (
    <View style={s.hero}>
      <View style={s.heroMedia}>
        <Image source={image} style={s.heroImg} resizeMode="contain" accessibilityElementsHidden importantForAccessibility="no" />
      </View>
      <View style={s.heroBody}>
        {kicker ? <Text style={s.tag}>{kicker}</Text> : null}
        <Text style={s.h1} accessibilityRole="header">{title}</Text>
        {subtitle ? <Text style={s.muted}>{subtitle}</Text> : null}
        {stats && stats.length > 0 ? (
          <View style={s.statRow}>
            {stats.map((st, idx) => (
              <View key={idx} style={s.statPill}>
                <Text style={s.statTxt}>{st}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
    </View>
  );
}

/** En-tête de section éditorial avec marqueur botanique et compteur. */
export function SectionHeader({ label, count }: { label: string; count?: string | number }) {
  return (
    <View style={s.secHead}>
      <View style={s.secDot} />
      <Text style={[s.tag, { flex: 1 }]}>{label}</Text>
      {count !== undefined ? (
        <View style={s.secCount}>
          <Text style={s.secCountTxt}>{count}</Text>
        </View>
      ) : null}
    </View>
  );
}

/** Extrait officiel + lien, repliés par défaut : on lit d'abord l'essentiel, la preuve est à un toucher. */
export function Source({ quote, url, source, reviewed }: { quote: string; url: string; source: string; reviewed?: boolean }) {
  const [open, setOpen] = React.useState(false);
  return (
    <View style={s.sourceBox}>
      <Pressable onPress={() => setOpen(o => !o)} accessibilityRole="button" accessibilityState={{ expanded: open }}
        accessibilityLabel="Extrait officiel" style={{ minHeight: 38, justifyContent: 'center' }}>
        <Text style={s.link}>{open ? '▾ Masquer l’extrait officiel' : '▸ Voir l’extrait officiel'}</Text>
      </Pressable>
      {open && (
        <View style={{ gap: 6, paddingBottom: 8 }}>
          <Text style={s.quote}>« {quote} »</Text>
          <Pressable onPress={() => Linking.openURL(url)} accessibilityRole="link" accessibilityLabel={`Source : ${source}`}>
            <Text style={s.link}>{source} ↗</Text>
          </Pressable>
          <Text style={reviewed ? s.ok : s.warn}>{reviewed ? 'Relu par un professionnel' : 'Source vérifiée automatiquement : pas encore relue par un professionnel'}</Text>
        </View>
      )}
    </View>
  );
}

const VERDICT: Record<string, { t: string; bg: string; fg: string; glyph: string }> = {
  aucune_selection: { t: 'Choisissez au moins une plante.', bg: C.line, fg: C.muted, glyph: '·' },
  contre_indication: { t: 'Contre-indication signalée', bg: C.red, fg: '#FFFFFF', glyph: '!' },
  alertes: { t: 'Alertes à lire avant tout usage', bg: C.sun, fg: C.ink, glyph: '!' },
  incomplet: { t: 'Évaluation incomplète : certains éléments ne sont pas couverts par notre base', bg: C.sun, fg: C.ink, glyph: '?' },
  aucune_alerte_dans_notre_base: { t: 'Aucune alerte dans notre base (ce n’est pas une garantie)', bg: '#DDF0E3', fg: '#14502F', glyph: '✓' },
};

/** Constat compact épinglé au-dessus du défilement : il rend visible l'effet de chaque ajout. */
export function VerdictBar({ r, count, onPress }: { r: Assessment; count: number; onPress: () => void }) {
  const v = VERDICT[r.verdict];
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`Constat sur ${count} plante${count > 1 ? 's' : ''} : ${v.t}. Toucher pour voir le détail.`}
      style={[s.vbar, { backgroundColor: v.bg }]}>
      <View style={[s.glyph, { backgroundColor: v.fg + '26', width: 28, height: 28, borderRadius: 14 }]}><Text style={[s.glyphTxt, { color: v.fg, fontSize: 15 }]}>{v.glyph}</Text></View>
      <Text style={[s.vbarTxt, { color: v.fg }]} numberOfLines={2}>{count} plante{count > 1 ? 's' : ''} · {v.t}</Text>
      <Text style={[s.vbarGo, { color: v.fg }]}>Détail ↑</Text>
    </Pressable>
  );
}

export function Notice() {
  return <Text style={s.notice}>{EDU}</Text>;
}

export function Badge({ severity }: { severity?: string | null }) {
  const color = SEV_COLOR[severity ?? ''] ?? C.green;
  const strong = severity === 'contraindiquee';
  return (
    <View style={[s.badge, strong ? { backgroundColor: color } : { backgroundColor: color + '1F' }]} accessible accessibilityLabel={`Gravité : ${severityLabel(severity)}`}>
      <Text style={[s.badgeTxt, { color: strong ? '#FFFFFF' : color }]}>{severityLabel(severity)}</Text>
    </View>
  );
}

export function Chip({ label, on, onPress }: { label: string; on: boolean; onPress: () => void }) {
  return (
    <Tap onPress={onPress} style={[s.chip, on && s.chipOn]} accessibilityRole="checkbox" accessibilityState={{ checked: on }} accessibilityLabel={label}>
      <Text style={on ? s.chipTxtOn : s.chipTxt}>{label}</Text>
    </Tap>
  );
}

export function AlertCard({ a }: { a: SafetyAlert }) {
  const accent = SEV_COLOR[a.severity ?? ''] ?? C.amber;
  return (
    <View style={[s.claim, { borderLeftWidth: 4, borderLeftColor: accent }]}>
      <View style={s.row}>
        <Text style={s.tag}>{a.plantFr}</Text>
        <Badge severity={a.severity} />
      </View>
      <Text style={s.body}>{a.statement}</Text>
      <Text style={s.muted}>{a.cause}</Text>
      <Source quote={a.quote} url={a.url} source={a.source} reviewed={a.reviewed} />
    </View>
  );
}

/** Verdict + alertes + notes + limites : même rendu partout (Sécurité, Mélange). */
export function SafetyReport({ r }: { r: Assessment }) {
  const v = VERDICT[r.verdict];
  return (
    <View style={{ gap: 12 }}>
      <View style={[s.verdict, { backgroundColor: v.bg }]} accessibilityLiveRegion="polite">
        <View style={[s.glyph, { backgroundColor: v.fg + '26' }]}><Text style={[s.glyphTxt, { color: v.fg }]}>{v.glyph}</Text></View>
        <Text style={[s.verdictTxt, { color: v.fg }]}>{v.t}</Text>
        {r.unknownMeds.length > 0 && <Text style={[s.warn, { color: v.fg }]}>Non reconnu : {r.unknownMeds.join(', ')}. Demandez à votre pharmacien.</Text>}
      </View>
      {r.alerts.map(a => <AlertCard key={a.plantId + a.claimId} a={a} />)}
      {r.notes.map((n, i) => <Text key={i} style={s.muted}>• {n.plantFr} : {n.text}</Text>)}
      <Text style={s.muted}>{r.coverage}</Text>
    </View>
  );
}

const SHADOW = { shadowColor: '#5C4315', shadowOpacity: 0.08, shadowRadius: 14, shadowOffset: { width: 0, height: 5 }, elevation: 3 } as const;

export const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: C.bg },
  pad: { paddingHorizontal: 18, paddingTop: 12, gap: 14, paddingBottom: 42 },
  h1: { color: C.ink, fontFamily: F.title, fontSize: 28, lineHeight: 33, letterSpacing: -0.8 },
  h2: { color: C.ink, fontFamily: F.heading, fontSize: 18.5, lineHeight: 23, letterSpacing: -0.3 },
  h3: { color: C.gold, fontFamily: F.bold, fontSize: 12, letterSpacing: 1.4, textTransform: 'uppercase', marginTop: 16 },
  latin: { color: C.muted, fontFamily: F.italic, fontSize: 14.5 },
  body: { color: C.body, fontFamily: F.body, fontSize: 15.5, lineHeight: 23.5 },
  quote: { color: C.muted, fontFamily: F.italic, fontSize: 14, lineHeight: 21, paddingLeft: 12, borderLeftWidth: 3, borderLeftColor: C.sun },
  muted: { color: C.muted, fontFamily: F.body, fontSize: 13.5, lineHeight: 19 },
  link: { color: C.gold, fontFamily: F.bold, fontSize: 13.5 },
  ok: { color: C.green, fontFamily: F.medium, fontSize: 12.5 },
  warn: { color: C.amber, fontFamily: F.medium, fontSize: 12.5, lineHeight: 18 },
  notice: { color: C.muted, fontFamily: F.body, fontSize: 11.5, lineHeight: 15.5 },
  hero: { backgroundColor: C.card, borderRadius: 24, borderWidth: 1, borderColor: C.border, overflow: 'hidden', ...SHADOW },
  heroMedia: { width: '100%', aspectRatio: 2, backgroundColor: C.cream, borderBottomWidth: 1, borderBottomColor: C.border },
  heroImg: { width: '100%', height: '100%' },
  heroBody: { paddingHorizontal: 16, paddingVertical: 14, gap: 5, backgroundColor: C.card },
  heroCompact: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderRadius: 22, borderWidth: 1, borderColor: C.border, overflow: 'hidden', ...SHADOW },
  heroCompactBody: { flex: 1, paddingHorizontal: 14, paddingVertical: 12, gap: 4 },
  heroCompactMedia: { width: 136, alignSelf: 'stretch', backgroundColor: C.cream, borderLeftWidth: 1, borderLeftColor: C.border, justifyContent: 'center', alignItems: 'center', padding: 6, overflow: 'hidden' },
  heroCompactImg: { width: 124, height: 93 },
  statRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  statPill: { backgroundColor: C.cream, borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingVertical: 3, paddingHorizontal: 9 },
  statTxt: { color: C.ink, fontFamily: F.medium, fontSize: 11.5 },
  secHead: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  secDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: C.gold },
  secCount: { backgroundColor: C.soft, borderRadius: 999, paddingVertical: 2, paddingHorizontal: 9 },
  secCountTxt: { color: C.ink, fontFamily: F.bold, fontSize: 11.5 },
  sourceBox: { backgroundColor: '#FAF4E6', borderRadius: 14, paddingHorizontal: 12, borderWidth: 1, borderColor: '#EFE4CE', gap: 4, marginTop: 4 },
  card: { backgroundColor: C.card, borderRadius: 20, padding: 15, gap: 8, borderWidth: 1, borderColor: C.border, ...SHADOW },
  verdict: { borderRadius: 22, padding: 18, gap: 10, ...SHADOW },
  verdictTxt: { fontFamily: F.title, fontSize: 22, lineHeight: 27, letterSpacing: -0.5 },
  vbar: { flexDirection: 'row', alignItems: 'center', gap: 10, borderRadius: 18, paddingVertical: 10, paddingHorizontal: 12, minHeight: 50, ...SHADOW },
  vbarTxt: { flex: 1, fontFamily: F.bold, fontSize: 13.5, lineHeight: 18 },
  vbarGo: { fontFamily: F.bold, fontSize: 12 },
  glyph: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  glyphTxt: { fontFamily: F.title, fontSize: 19 },
  backdrop: { flex: 1, backgroundColor: C.bg },
  sheet: { flex: 1, backgroundColor: C.bg },
  close: { color: C.ink, fontFamily: F.bold, fontSize: 14, padding: 12 },
  claim: { backgroundColor: C.card, borderRadius: 20, padding: 15, gap: 8, borderWidth: 1, borderColor: C.border, ...SHADOW },
  tag: { color: C.gold, fontFamily: F.bold, fontSize: 11, letterSpacing: 1.3, textTransform: 'uppercase' },
  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingVertical: 4, paddingHorizontal: 10 },
  badgeTxt: { fontFamily: F.bold, fontSize: 11, letterSpacing: 0.3 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 44, gap: 10 },
  input: { backgroundColor: C.card, color: C.ink, fontFamily: F.medium, borderWidth: 1.5, borderColor: C.line, borderRadius: 16, paddingHorizontal: 14, minWidth: 100, minHeight: 48, textAlign: 'right', fontSize: 15.5 },
  inputWide: { width: '100%', textAlign: 'left' },
  searchWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: C.card, borderWidth: 1.5, borderColor: C.line, borderRadius: 18, paddingHorizontal: 14, minHeight: 48, gap: 8, ...SHADOW },
  searchInput: { flex: 1, color: C.ink, fontFamily: F.medium, fontSize: 15.5, paddingVertical: 8 },
  headerPill: { backgroundColor: C.card, borderWidth: 1, borderColor: C.line, borderRadius: 999, paddingHorizontal: 11, minHeight: 38, justifyContent: 'center' },
  headerPillTxt: { color: C.ink, fontFamily: F.bold, fontSize: 12.5 },
  tabs: { flexDirection: 'row', backgroundColor: C.card, borderTopWidth: 1, borderTopColor: C.border, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 6, paddingTop: 8, paddingBottom: 10, ...SHADOW, shadowOffset: { width: 0, height: -4 } },
  tab: { flex: 1, paddingVertical: 6, paddingHorizontal: 2, alignItems: 'center', minHeight: 50, justifyContent: 'center', borderRadius: 16, gap: 2 },
  tabActive: { backgroundColor: C.soft },
  tabIcon: { color: C.muted, fontSize: 15, lineHeight: 17 },
  tabIconOn: { color: C.gold },
  tabTxt: { color: C.muted, fontFamily: F.medium, fontSize: 11.5 },
  tabOn: { color: C.gold, fontFamily: F.bold },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: C.card, borderWidth: 1.5, borderColor: C.line, borderRadius: 999, paddingVertical: 8, paddingHorizontal: 13, minHeight: 40, justifyContent: 'center' },
  chipOn: { backgroundColor: C.ink, borderColor: C.ink },
  chipTxt: { color: C.ink, fontFamily: F.medium, fontSize: 13.5 },
  chipTxtOn: { color: '#FFFFFF', fontFamily: F.bold, fontSize: 13.5 },
  brand: { color: C.ink, fontFamily: F.title, fontSize: 24, letterSpacing: -0.8, flexShrink: 1 },
  header: { paddingHorizontal: 18, paddingTop: 8, paddingBottom: 8, gap: 4, borderBottomWidth: 1, borderBottomColor: C.border, backgroundColor: C.bg },
  primaryBtn: { backgroundColor: C.ink, borderRadius: 999, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20, ...SHADOW },
  primaryBtnTxt: { color: '#FFFFFF', fontSize: 15.5, fontFamily: F.bold },
  index: { flexDirection: 'row', alignItems: 'baseline', gap: 14, paddingVertical: 14 },
  num: { color: C.gold, fontFamily: F.heading, fontSize: 14, width: 26 },
});
