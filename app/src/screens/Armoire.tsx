import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import type { PlantData, Profile } from '../safety';
import { plants } from '../bundle';
import {
  activeProfile,
  addProfile,
  MAX_PROFILES,
  removeProfile,
  selectProfile,
  updateActiveProfile,
  type Armoire as ArmoireData,
} from '../armoire';
import { F } from '../fonts';
import { C, Chip, Notice, s } from './shared';
import { ProfileEditor } from './ProfileEditor';

type Props = {
  armoire: ArmoireData;
  writable: boolean;
  onChange: (next: ArmoireData) => void;
  onOpen: (p: PlantData) => void;
  onWipe: () => void;
  onCheck: (ids: string[]) => void;
};

/** Mon armoire : plantes favorites et profils de santé familiaux, tous stockés sur ce téléphone uniquement. */
export function Armoire({ armoire, writable, onChange, onOpen, onWipe, onCheck }: Props) {
  const [newName, setNewName] = useState('');
  const favs = plants.filter(p => armoire.favorites.includes(p.id));
  const current = activeProfile(armoire);
  const setProfile = (profile: Profile) => onChange(updateActiveProfile(armoire, profile));
  const removeFav = (id: string) => onChange({ ...armoire, favorites: armoire.favorites.filter(x => x !== id) });

  const createProfile = () => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    onChange(addProfile(armoire, trimmed));
    setNewName('');
  };

  const askRemoveProfile = () => {
    if (armoire.profiles.length <= 1) return;
    Alert.alert(
      `Supprimer le profil « ${current.name} » ?`,
      'Ce profil sera retiré de ce téléphone.',
      [{ text: 'Annuler', style: 'cancel' }, { text: 'Supprimer', style: 'destructive', onPress: () => onChange(removeProfile(armoire, current.id)) }],
    );
  };

  const wipe = () => Alert.alert(
    'Effacer mes données ?',
    'Les plantes favorites et tous les profils seront supprimés de ce téléphone.',
    [{ text: 'Annuler', style: 'cancel' }, { text: 'Effacer', style: 'destructive', onPress: onWipe }],
  );

  return (
    <ScrollView contentContainerStyle={s.pad}>
      <Text style={s.h1} accessibilityRole="header">Mon armoire</Text>
      <Text style={s.muted}>
        Vos données restent sur ce téléphone. Le stockage local n’est PAS chiffré : évitez de l’utiliser sur un appareil partagé.
      </Text>
      {!writable && <Text style={s.warn}>Lecture impossible : rien ne sera enregistré tant que l’app n’a pas pu lire votre armoire.</Text>}

      <Text style={s.tag}>PLANTES FAVORITES</Text>
      {favs.length === 0 && <Text style={s.muted}>Aucune favorite. Ajoutez-en depuis une fiche plante.</Text>}
      {favs.length > 0 && (
        <Pressable onPress={() => onCheck(favs.map(p => p.id))} accessibilityRole="button" accessibilityLabel="Vérifier la sécurité de mes plantes favorites"
          style={{ backgroundColor: C.ink, borderRadius: 24, minHeight: 48, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 }}>
          <Text style={{ color: '#FFFFFF', fontSize: 16, fontFamily: F.bold }}>Vérifier la sécurité de mes {favs.length} favorite{favs.length > 1 ? 's' : ''}</Text>
        </Pressable>
      )}
      {favs.map(p => (
        <View key={p.id} style={s.card}>
          <Pressable onPress={() => onOpen(p)} accessibilityRole="button" accessibilityLabel={`Ouvrir la fiche ${p.fr}`}>
            <Text style={s.h2}>{p.fr}</Text>
            <Text style={s.latin}>{p.latin}</Text>
          </Pressable>
          <Pressable onPress={() => removeFav(p.id)} disabled={!writable} accessibilityRole="button" accessibilityLabel={`Retirer ${p.fr} des favoris`} style={{ minHeight: 44, justifyContent: 'center' }}>
            <Text style={s.link}>Retirer des favoris</Text>
          </Pressable>
        </View>
      ))}

      <Text style={s.tag}>PROFILS FAMILIAUX ({armoire.profiles.length}/{MAX_PROFILES})</Text>
      <Text style={s.muted}>
        Profil actif : {current.name} (utilisé par Sécurité et Mélange).
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingRight: 20 }}>
        {armoire.profiles.map(p => (
          <Chip key={p.id} label={p.name} on={p.id === current.id} onPress={() => onChange(selectProfile(armoire, p.id))} />
        ))}
      </ScrollView>

      {armoire.profiles.length < MAX_PROFILES && (
        <View style={s.row} pointerEvents={writable ? 'auto' : 'none'}>
          <TextInput
            style={[s.input, { flex: 1, textAlign: 'left', marginRight: 8 }]}
            value={newName}
            onChangeText={setNewName}
            onSubmitEditing={createProfile}
            placeholder="Ajouter un profil (ex. Enfant, Conjoint)"
            placeholderTextColor={C.muted}
            accessibilityLabel="Nom du nouveau profil familial"
          />
          <Pressable onPress={createProfile} disabled={!writable || !newName.trim()} accessibilityRole="button" accessibilityLabel="Ajouter ce profil familial"
            style={{ backgroundColor: C.ink, borderRadius: 20, minHeight: 44, paddingHorizontal: 16, justifyContent: 'center', opacity: writable && newName.trim() ? 1 : 0.45 }}>
            <Text style={{ color: '#FFFFFF', fontSize: 14, fontFamily: F.bold }}>Ajouter</Text>
          </Pressable>
        </View>
      )}

      {armoire.profiles.length > 1 && (
        <Pressable onPress={askRemoveProfile} disabled={!writable} accessibilityRole="button" accessibilityLabel={`Supprimer le profil ${current.name}`} style={{ alignSelf: 'flex-start', minHeight: 40, justifyContent: 'center' }}>
          <Text style={{ color: C.red, fontSize: 14 }}>Supprimer le profil « {current.name} »</Text>
        </Pressable>
      )}

      <Text style={s.tag}>PROFIL DE SANTÉ : {current.name.toUpperCase()}</Text>
      <View pointerEvents={writable ? 'auto' : 'none'} style={{ opacity: writable ? 1 : 0.5 }}>
        <ProfileEditor profile={current.profile} onChange={setProfile} />
      </View>

      <Pressable onPress={wipe} disabled={!writable} accessibilityRole="button" accessibilityLabel="Effacer toutes mes données de ce téléphone" style={{ minHeight: 44, justifyContent: 'center', marginTop: 16 }}>
        <Text style={{ color: C.red, fontSize: 15 }}>Effacer mes données de ce téléphone</Text>
      </Pressable>
      <Notice />
    </ScrollView>
  );
}
