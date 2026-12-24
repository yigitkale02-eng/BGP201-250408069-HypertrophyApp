import { useState } from 'react';
import { Modal, View, Text, ScrollView, Pressable, Share, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C, U } from '../constants/theme';
import { Action, Button, Icon } from './Ui';
import { MovementVideo } from './MovementVideo';
import { Info } from './ExerciseMedia';
import { Prescription } from './Prescription';
import { useTraining } from '../context/WorkoutContext';
import type { Exercise } from '../types';
export function ExerciseGuide({ ex, close, add }: { ex: Exercise; close: () => void; add: () => void }) {
  const { preset, customize, toggle, favorites, ratings, rate } = useTraining(),
    item = preset(ex);
  const { height, width } = useWindowDimensions();
  const [edit, setEdit] = useState(false),
    [stars, setStars] = useState(false),
    [message, setMessage] = useState('');
  const reps = item.repRange.min + (item.repRange.max === item.repRange.min ? '' : '–' + item.repRange.max);
  const fav = favorites.includes(ex.id);
  const rating = ratings[ex.id];
  function share() {
    Share.share({
      message: ['KaleFit', ex.name, item.sets + ' set × ' + reps + ' tekrar · ' + item.targetRir.min + ' RIR'].join('\n'),
    }).catch(() => setMessage('Bu cihazda paylaşım açılamadı.'));
  }
  if (edit)
    return (
      <Prescription
        item={item}
        close={() => setEdit(false)}
        apply={(next) => {
          if (next) customize(next);
          setEdit(false);
        }}
      />
    );
  return (
    <Modal visible animationType="slide" onRequestClose={close}>
      <SafeAreaView style={U.page}>
        <View style={[U.row, { minHeight: 56, paddingHorizontal: 8 }]}>
          <Action name="chevron-back" label="Geri dön" onPress={close} />
          <Text numberOfLines={2} style={[U.fill, U.heading, { textAlign: 'center' }]}>
            {ex.name}
          </Text>
          <Action label="Ekle" name="add" color={C.link} onPress={add} />
        </View>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 48 }}>
          <MovementVideo
            key={ex.id}
            ex={ex}
            height={Math.min(430, Math.max(202, Math.min(height * 0.41, (width * 9) / 16)))}
          />
          <View style={[U.pad, { paddingTop: 8, gap: 18 }]}>
            <View style={U.between}>
              <Button label="Hedefi düzenle" icon="create-outline" mode="dark" small onPress={() => setEdit(true)} />
              <View style={U.row}>
                <Action
                  label="Favorilere ekle veya çıkar"
                  name={fav ? 'heart' : 'heart-outline'}
                  color={fav ? C.red : C.white}
                  onPress={() => toggle(ex)}
                  size={25}
                />
                <Action label="Paylaş" name="paper-plane-outline" onPress={share} size={23} />
              </View>
            </View>
            <View style={U.between}>
              {[
                [item.sets, 'Set'],
                [reps, 'Tekrar'],
                [item.targetRir.min.toFixed(1), 'RIR'],
              ].map(([n, t]) => (
                <View key={t}>
                  <Text style={U.num}>{n}</Text>
                  <Text style={U.label}>{t}</Text>
                </View>
              ))}
              <Pressable
                accessibilityLabel="Puan ver"
                accessibilityRole="button"
                onPress={() => setStars(!stars)}
                style={[U.row, { borderRadius: 24, padding: 12, backgroundColor: C.panel, gap: 6 }]}
              >
                <Text style={U.label}>{rating ? rating.toFixed(1) : 'Puan'}</Text>
                <Icon name={rating ? 'star' : 'star-outline'} size={20} color={C.gold} />
              </Pressable>
            </View>
            {stars && (
              <View style={U.between}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <Action
                    key={n}
                    name={rating >= n ? 'star' : 'star-outline'}
                    label={n + ' yıldız'}
                    color={C.gold}
                    onPress={() => {
                      rate(ex.id, n);
                      setStars(false);
                    }}
                  />
                ))}
                <Action
                  label="Puanı sil"
                  name="close"
                  onPress={() => {
                    rate(ex.id, 0);
                    setStars(false);
                  }}
                />
              </View>
            )}
            {!!message && <Text style={U.small}>{message}</Text>}
            <Info ex={ex} item={item} />
            <Button label="Programa veya antrenmana ekle" icon="add" onPress={add} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
