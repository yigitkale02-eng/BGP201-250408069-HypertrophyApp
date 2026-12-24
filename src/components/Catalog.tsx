import { useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, Text, View } from 'react-native';
import { useCatalog } from '../hooks/useCatalog';
import { MUSCLE, EQUIP, LEVEL } from '../constants/labels';
import { C, U } from '../constants/theme';
import { Action, Button, Chip, Empty, Field, Icon, Sheet } from './Ui';
import { Media } from './ExerciseMedia';
import type { EquipmentTag, Exercise, MuscleGroup, ExperienceLevel } from '../types';
import type { Zone } from '../data/regions';
import { useTraining } from '../context/WorkoutContext';
type Catalog = ReturnType<typeof useCatalog>;
export function Filters({ catalog: c }: { catalog: Catalog }) {
  const [filter, setFilter] = useState(false);
  return (
    <View style={{ gap: 9, padding: 14 }}>
      <View style={U.row}>
        <View style={U.fill}>
          <Field placeholder="Egzersiz veya kas ara" value={c.search} onChangeText={c.setSearch} />
        </View>
        <Action
          name="options-outline"
          label="Filtrele"
          color={c.level || c.focus || c.equip || c.muscle ? C.link : C.white}
          style={U.round}
          onPress={() => setFilter(!filter)}
        />
      </View>
      {c.female && (
        <View style={U.wrap}>
          <Chip
            icon="play-circle-outline"
            text="Kadın eğitmen"
            active={c.womenOnly}
            onPress={() => c.setOnlyWomen(!c.womenOnly)}
          />
        </View>
      )}
      {filter && (
        <View style={{ gap: 10 }}>
          <View style={U.between}>
            <Text style={U.note}>KAS GRUBU</Text>
            <Text
              style={U.link}
              onPress={() => {
                c.setMuscle(undefined);
                c.setEquip(undefined);
                c.setLevel(undefined);
                c.setFocus('');
                c.setOnlyWomen(false);
              }}
            >
              Temizle
            </Text>
          </View>
          <View style={U.wrap}>
            {(Object.keys(MUSCLE) as MuscleGroup[]).map((m) => (
              <Chip
                key={m}
                text={MUSCLE[m]}
                active={m === c.muscle}
                onPress={() => c.setMuscle(c.muscle === m ? undefined : m)}
              />
            ))}
          </View>
          <Text style={U.note}>SEVİYE</Text>
          <View style={U.wrap}>
            {(Object.keys(LEVEL) as ExperienceLevel[]).map((k) => (
              <Chip
                key={k}
                text={LEVEL[k]}
                active={k === c.level}
                onPress={() => c.setLevel(c.level === k ? undefined : k)}
              />
            ))}
          </View>
          <Text style={U.note}>ÖZEL NİTELİKLER</Text>
          <View style={U.wrap}>
            {['Uzun', 'Kısa', 'Dengeli', 'Sabit', 'Tek taraflı', 'Overload'].map((k) => (
              <Chip
                key={k}
                text={['Uzun', 'Kısa'].includes(k) ? k + ' kas boyu' : k}
                active={k === c.focus}
                onPress={() => c.setFocus(c.focus === k ? '' : k)}
              />
            ))}
          </View>
          <Text style={U.note}>EKİPMAN</Text>
          <View style={U.wrap}>
            {(Object.keys(EQUIP) as EquipmentTag[]).map((k) => (
              <Chip
                key={k}
                text={EQUIP[k]}
                active={k === c.equip}
                onPress={() => c.setEquip(c.equip === k ? undefined : k)}
              />
            ))}
          </View>
          <Button small label={c.list.length + ' egzersizi göster'} onPress={() => setFilter(false)} />
        </View>
      )}
      <View style={U.between}>
        <Text style={[U.small, U.fill]}>
          {c.list.length} egzersiz{c.muscle ? ' · ' + MUSCLE[c.muscle] : ''}
          {c.equip ? ' · ' + EQUIP[c.equip] : ''}
          {c.level ? ' · ' + LEVEL[c.level] : ''}
          {c.focus ? ' · ' + c.focus : ''}
        </Text>
        {c.loading ? (
          <ActivityIndicator color={C.red} />
        ) : (
          <Text style={[U.small, { color: c.offline ? C.gold : C.muted }]} onPress={c.refresh}>
            {c.offline ? 'wger çevrimdışı · Yenile' : 'wger · Yenile ↻'}
          </Text>
        )}
      </View>
    </View>
  );
}
export function CatalogList({
  catalog: c,
  choose,
  checked,
  exclude = [],
}: {
  catalog: Catalog;
  choose: (e: Exercise) => void;
  checked?: string[];
  exclude?: string[];
}) {
  const { toggle, favorites } = useTraining();
  return (
    <FlatList
      style={U.fill}
      showsVerticalScrollIndicator={false}
      keyExtractor={(e) => e.id}
      keyboardShouldPersistTaps="handled"
      data={c.list.filter((e) => !exclude.includes(e.id))}
      refreshing={c.loading}
      onRefresh={c.refresh}
      ListHeaderComponent={<Filters catalog={c} />}
      ListEmptyComponent={!c.loading ? <Empty text="Sonuç bulunamadı. Aramayı veya filtreleri değiştir." /> : undefined}
      initialNumToRender={7}
      windowSize={5}
      contentContainerStyle={{ paddingBottom: 40 }}
      renderItem={({ item: e }) => {
        const picked = checked?.includes(e.id),
          fav = favorites.includes(e.id);
        return (
          <View style={{ paddingHorizontal: 16 }}>
            <View style={[U.row, U.divider]}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={e.name}
                style={[U.row, U.fill]}
                onPress={() => choose(e)}
              >
                <Media ex={e} height={60} />
                <View style={[U.fill, { gap: 5 }]}>
                  <Text style={U.label}>{e.name}</Text>
                  <Text style={U.small}>
                    {MUSCLE[e.primaryMuscles[0]]} · {EQUIP[e.equipment[0]]}
                    {e.source === 'wger' ? '  ·  wger' : ''}
                  </Text>
                </View>
                {checked && <Icon name={picked ? 'checkbox' : 'square-outline'} color={picked ? C.red : C.muted} />}
              </Pressable>
              {!checked && (
                <Action
                  name={fav ? 'heart' : 'heart-outline'}
                  color={fav ? C.red : C.muted}
                  onPress={() => toggle(e)}
                  label="Favori değiştir"
                />
              )}
            </View>
          </View>
        );
      }}
    />
  );
}
interface PickerProps {
  open: boolean;
  close: () => void;
  add: (e: Exercise[]) => void;
  exclude: string[];
  zone?: Zone;
}
export function Picker(props: PickerProps) {
  return props.open ? <OpenPicker {...props} /> : null;
}
function OpenPicker({ open, close, add, exclude, zone }: PickerProps) {
  const c = useCatalog(zone);
  const [items, set] = useState<Exercise[]>([]);
  const ids = items.map((e) => e.id);
  return (
    <Sheet title="Egzersizleri ekle" open={open} plain full close={close}>
      <CatalogList
        catalog={c}
        exclude={exclude}
        checked={ids}
        choose={(e) => set(ids.includes(e.id) ? items.filter((i) => i.id !== e.id) : [...items, e])}
      />
      <Button
        style={{ marginHorizontal: 15 }}
        disabled={!items.length}
        label={items.length ? items.length + ' hareket ekle' : 'Hareket seç'}
        onPress={() => {
          add(items);
          close();
        }}
      />
    </Sheet>
  );
}
