import { useState } from 'react';
import { View, Text, ScrollView, Pressable } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { C, U } from '../constants/theme';
import { LEVEL, EQUIP } from '../constants/labels';
import { useTraining } from '../context/WorkoutContext';
import { useAuth } from '../context/AuthContext';
import { Button, Chip, Field, Icon, Page, Row, Sheet } from '../components/Ui';
import { COUNTS } from '../utils/plans';
import type { EquipmentTag, ExperienceLevel } from '../types';
import { resetPassword } from '../services/authService';
import { PhotoEditor, ProfilePhoto, useProfilePhoto } from '../components/ProfilePhoto';
export default function ProfileScreen() {
  const { selectAtlas } = useTraining();
  const { profile: p, guest, user, logout, updateProfile } = useAuth();
  const photo = useProfilePhoto(user?.uid);
  const [open, show] = useState(false),
    [name, setName] = useState(''),
    [height, setHeight] = useState('');
  const [experience, update] = useState(p.experienceProfile),
    [gender, choose] = useState(p.gender),
    [problem, warn] = useState(''),
    [busy, wait] = useState(false);
  const locked = busy || photo.picking || photo.loading;
  function close() {
    if (busy || photo.picking) return;
    photo.reset();
    warn('');
    show(false);
  }
  function edit() {
    setName(p.fullName);
    setHeight(p.heightCm ? String(p.heightCm) : '');
    choose(p.gender);
    update(p.experienceProfile);
    warn('');
    show(true);
  }
  async function save() {
    if (locked || !user) return;
    const cm = Number(height.replace(',', '.'));
    if (name.trim().length < 2 || (height && !(cm >= 80 && cm <= 250)))
      return warn('Adını ve varsa boyunu santimetre cinsinden kontrol et.');
    wait(true);
    warn('');
    const fieldsChanged =
      name.trim() !== p.fullName || cm !== p.heightCm || gender !== p.gender || experience !== p.experienceProfile;
    try {
      if (fieldsChanged) {
        await updateProfile({ ...p, fullName: name.trim(), gender, heightCm: cm, experienceProfile: experience });
        if (gender !== p.gender) selectAtlas(null);
      }
      try {
        await photo.commit();
      } catch {
        warn(
          (fieldsChanged ? 'Profil bilgilerin kaydedildi. ' : '') +
            'Fotoğraf kaydedilemedi. Cihazda boş alan olduğunu kontrol et.',
        );
        return;
      }
      show(false);
    } catch {
      warn('Profil güncellenemedi.');
    } finally {
      wait(false);
    }
  }
  return (
    <Page scroll={false}>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <LinearGradient colors={[C.wine, C.bg]} style={[U.center, { padding: 22, gap: 10 }]}>
          <ProfilePhoto name={p.fullName} uri={photo.saved} edit={edit} />
          <Text style={U.heading}>{p.fullName}</Text>
          <Pressable accessibilityRole="button" hitSlop={6} onPress={edit}>
            <Text style={U.link}>Profilini düzenle</Text>
          </Pressable>
        </LinearGradient>
        <View style={{ paddingHorizontal: 19, gap: 5 }}>
          <View style={U.row}>
            <View style={[U.card, U.fill]}>
              <Text style={U.small}>Cinsiyet</Text>
              <Text style={U.label}>{p.gender === 'female' ? 'Kadın' : 'Erkek'}</Text>
            </View>
            <View style={[U.card, U.fill]}>
              <Text style={U.small}>Boy</Text>
              <Text style={U.label}>{p.heightCm ? p.heightCm + ' cm' : '–'}</Text>
            </View>
          </View>
          <Row title={guest ? 'Misafir modu' : 'E-posta'} detail={guest ? 'Bu cihaz' : user?.email} onPress={edit} />
          <Row title="Antrenman tercihleri" detail={LEVEL[p.experienceProfile.experienceLevel]} onPress={edit} />
          <Row
            title="KaleBot"
            icon="sparkles-outline"
            color={C.link}
            detail="Gemini"
            onPress={() => router.push('/coach')}
          />
          <Row title="Antrenman geçmişi" icon="time-outline" onPress={() => router.push('/history')} />
          <Row title="Ölçülerim" icon="resize-outline" onPress={() => router.push('/measurements')} />
          {!guest && user && (
            <Row
              title="Şifre sıfırlama e-postası gönder"
              onPress={async () => {
                try {
                  await resetPassword(user.email);
                  warn('Gelen kutunu kontrol et.');
                } catch {
                  warn('E-posta gönderilemedi.');
                }
              }}
            />
          )}
          <View style={[U.between, U.divider]}>
            <Text style={U.text}>KaleFit Pro</Text>
            <View style={U.row}>
              <Icon name="lock-open-outline" color={C.green} size={18} />
              <Text style={U.small}>Ücretsiz</Text>
            </View>
          </View>
          <Row title="Çıkış yap" color={C.link} onPress={() => logout().catch(() => warn('Çıkış yapılamadı.'))} />
          {!!problem && !open && <Text style={U.danger}>{problem}</Text>}
        </View>
      </ScrollView>
      <Sheet title="Profili düzenle" open={open} close={close} plain>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[U.pad, { paddingTop: 4, paddingBottom: 16, gap: 13 }]}
        >
          <PhotoEditor photo={photo} name={name} busy={busy} />
          <Field label="Ad" value={name} maxLength={45} onChangeText={setName} />
          <Field label="Boy (cm)" keyboardType="decimal-pad" value={height} onChangeText={setHeight} />
          <View style={U.wrap}>
            {(['male', 'female'] as const).map((g) => (
              <Chip key={g} text={g === 'male' ? 'Erkek' : 'Kadın'} active={gender === g} onPress={() => choose(g)} />
            ))}
          </View>
          <Text style={U.note}>SEVİYE</Text>
          <View style={U.wrap}>
            {(Object.keys(LEVEL) as ExperienceLevel[]).map((level) => (
              <Chip
                key={level}
                text={LEVEL[level]}
                active={experience.experienceLevel === level}
                onPress={() => update({ ...experience, experienceLevel: level })}
              />
            ))}
          </View>
          <Text style={U.note}>HAFTALIK GÜN</Text>
          <View style={U.wrap}>
            {COUNTS.map((n) => (
              <Chip
                key={n}
                text={String(n)}
                active={experience.daysPerWeek === n}
                onPress={() => update({ ...experience, daysPerWeek: n })}
              />
            ))}
          </View>
          <Text style={U.note}>EKİPMAN • BOŞ BIRAKIRSAN TÜMÜ</Text>
          <View style={U.wrap}>
            {(Object.keys(EQUIP) as EquipmentTag[]).map((k) => {
              const current = experience.equipment ?? [],
                on = current.includes(k);
              return (
                <Chip
                  key={k}
                  text={EQUIP[k]}
                  active={on}
                  onPress={() =>
                    update({ ...experience, equipment: on ? current.filter((v) => v !== k) : [...current, k] })
                  }
                />
              );
            })}
          </View>
        </ScrollView>
        <View style={{ paddingHorizontal: 17, paddingTop: 12, gap: 8, borderTopWidth: 1, borderTopColor: C.raised }}>
          {!!problem && <Text style={U.danger}>{problem}</Text>}
          <Button busy={busy} disabled={locked} label="Değişiklikleri kaydet" onPress={save} />
        </View>
      </Sheet>
    </Page>
  );
}
