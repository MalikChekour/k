import React, { useEffect, useState } from 'react';
import { Pressable, StatusBar, Text, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import type { PlantData } from './src/safety';
import { EMPTY_ARMOIRE, toggleFavorite } from './src/armoire';
import type { Armoire as ArmoireData } from './src/armoire';
import { clearArmoire, loadArmoire, saveArmoire } from './src/storage';
import { C, Notice, Tap, s } from './src/screens/shared';
import { useAppFonts } from './src/fonts';
import { Library } from './src/screens/Library';
import { PlantSheet } from './src/screens/PlantSheet';
import { Mix } from './src/screens/Mix';
import { Safety } from './src/screens/Safety';
import { Lab } from './src/screens/Lab';
import { Armoire } from './src/screens/Armoire';
import { About } from './src/screens/About';
import { Diets } from './src/screens/Diets';

type Tab = 'lib' | 'mix' | 'secu' | 'armoire' | 'lab';
const T = '\uFE0E';
const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'lib', label: 'Plantes', icon: '\u2766' },
  { id: 'mix', label: 'Mélange', icon: '\u2697' + T },
  { id: 'secu', label: 'Sécurité', icon: '\u2696' + T },
  { id: 'armoire', label: 'Armoire', icon: '\u25C8' },
  { id: 'lab', label: 'Labo', icon: '\u25CE' },
];

function Shell() {
  const insets = useSafeAreaInsets();
  const [tab, setTab] = useState<Tab>('lib');
  const [open, setOpen] = useState<PlantData | null>(null);
  const [armoire, setArmoire] = useState<ArmoireData>(EMPTY_ARMOIRE);
  const [ready, setReady] = useState(false);
  const [writable, setWritable] = useState(false);
  const [about, setAbout] = useState(false);
  const [dietsOpen, setDietsOpen] = useState(false);
  const [seed, setSeed] = useState<{ n: number; ids: string[] }>({ n: 0, ids: [] });
  const fontsReady = useAppFonts();

  useEffect(() => {
    let alive = true;
    loadArmoire().then(({ data, ok }) => {
      if (!alive) return;
      setArmoire(data);
      setWritable(ok);
      setReady(true);
    });
    return () => { alive = false; };
  }, []);

  // Une écriture n'a lieu que si la lecture a réussi : on ne réécrit jamais ce qu'on n'a pas pu lire.
  const update = (next: ArmoireData) => {
    setArmoire(next);
    if (writable) void saveArmoire(next);
  };
  const wipe = async () => {
    if (await clearArmoire()) setArmoire(EMPTY_ARMOIRE);
  };

  if (!fontsReady) return <View style={s.root} />;
  return (
    <SafeAreaView style={s.root} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <View style={s.header}>
        <View style={s.row}>
          <Text style={s.brand} accessibilityRole="header" numberOfLines={1} adjustsFontSizeToFit>
            Apothecaria<Text style={{ color: C.gold }}>.</Text>
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, flexShrink: 0 }}>
            <Tap onPress={() => setDietsOpen(true)} accessibilityRole="button" accessibilityLabel="Ouvrir Régimes alimentaires" style={s.headerPill}>
              <Text style={s.headerPillTxt} numberOfLines={1}>Régimes</Text>
            </Tap>
            <Tap onPress={() => setAbout(true)} accessibilityRole="button" accessibilityLabel="Ouvrir Sources et méthode" style={s.headerPill}>
              <Text style={s.headerPillTxt} numberOfLines={1}>Sources</Text>
            </Tap>
          </View>
        </View>
        <Notice />
      </View>
      <View style={{ flex: 1 }}>
        {tab === 'lib' && <Library onOpen={setOpen} favorites={armoire.favorites} writable={writable && ready} onToggleFav={id => update(toggleFavorite(armoire, id))} />}
        {tab === 'mix' && <Mix profile={armoire.profile} />}
        {tab === 'secu' && <Safety key={seed.n} profile={armoire.profile} seed={seed.ids} />}
        {tab === 'armoire' && ready && (
          <Armoire armoire={armoire} writable={writable} onChange={update} onOpen={setOpen} onWipe={wipe} onCheck={ids => { setSeed({ n: seed.n + 1, ids }); setTab('secu'); }} />
        )}
        {tab === 'lab' && <Lab />}
      </View>
      <View style={[s.tabs, { paddingBottom: 10 + insets.bottom }]} accessibilityRole="tablist">
        {TABS.map(k => {
          const on = tab === k.id;
          return (
            <Pressable
              key={k.id}
              style={[s.tab, on && s.tabActive]}
              onPress={() => { if (k.id !== 'secu') setSeed(v => ({ ...v, ids: [] })); setTab(k.id); }}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={k.label}
            >
              <Text style={[s.tabIcon, on && s.tabIconOn]} accessibilityElementsHidden importantForAccessibility="no">{k.icon}</Text>
              <Text style={[s.tabTxt, on && s.tabOn]} numberOfLines={1} adjustsFontSizeToFit>{k.label}</Text>
            </Pressable>
          );
        })}
      </View>
      <PlantSheet plant={open} onClose={() => setOpen(null)} favorites={armoire.favorites} writable={writable && ready} onToggleFav={id => update(toggleFavorite(armoire, id))} />
      <Diets visible={dietsOpen} onClose={() => setDietsOpen(false)} />
      <About visible={about} onClose={() => setAbout(false)} />
    </SafeAreaView>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <Shell />
    </SafeAreaProvider>
  );
}
