import { useState, useRef } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { ZONES, zoneName } from '../data/regions';
import { C, U, S } from '../constants/theme';
import { MUSCLE, EQUIP } from '../constants/labels';
import { Action, Button, Empty, Page, Sheet } from '../components/Ui';
import { CatalogList } from '../components/Catalog';
import { ExerciseGuide } from '../components/ExerciseGuide';
import { FormModel } from '../components/FormModel';
import { FormPlayer, YoutubeForm } from '../components/FormPlayer';
import { localForm } from '../data/formClips';
import { clipModel, womenForm, formLink, remoteForm } from '../services/formVideo';
import { Media, heatFor, rearView } from '../components/ExerciseMedia';
import { Atlas } from '../components/Atlas';
import { useCatalog } from '../hooks/useCatalog';
import { useTraining } from '../context/WorkoutContext';
import type { SearchParams } from '../navigation/types';
import type { Exercise } from '../types';
export default function BrowseScreen() {
  const params = useLocalSearchParams<SearchParams>();
  const zone = ZONES.find((z) => zoneName(z) === params.region);
  const catalog = useCatalog(zone, !!params.favorites),
    { list } = catalog;
  const [stream, setStream] = useState('');
  const [retry, attempt] = useState(0);
  const { atlasModel, favorites, toggle, plan, preset, remember, insert, save, active, error } = useTraining();
  const [feed, setFeed] = useState(!!zone),
    [index, setIndex] = useState(0),
    [height, setHeight] = useState(0);
  const [panel, setPanel] = useState(''),
    [selected, setSelected] = useState<Exercise>();
  const ref = useRef<FlatList<Exercise>>(null);
  const go = (n: number) => {
    setIndex(n);
    ref.current?.scrollToIndex({ index: n, animated: true });
  };
  function show(e: Exercise, next: string) {
    setSelected(e);
    setPanel(next);
  }
  const ex = selected;
  const close = () => setPanel('');
  function launch(e: Exercise) {
    insert(e);
    close();
    router.replace('/session');
  }
  return (
    <Page
      title={params.region ?? (params.favorites ? 'Favoriler' : 'Egzersiz ara')}
      back
      scroll={false}
      right={
        <Action
          name={feed ? 'search-outline' : 'albums-outline'}
          label={feed ? 'Liste ve filtre' : 'Kart görünümü'}
          onPress={() => {
            setFeed(!feed);
            setIndex(0);
          }}
        />
      }
    >
      {feed ? (
        <View style={U.fill} onLayout={(e) => setHeight(e.nativeEvent.layout.height)}>
          {height > 0 && (
            <FlatList
              ref={ref}
              data={list}
              keyExtractor={(e) => e.id}
              pagingEnabled
              showsVerticalScrollIndicator={false}
              initialScrollIndex={Math.min(index, Math.max(0, list.length - 1))}
              initialNumToRender={2}
              windowSize={3}
              getItemLayout={(_, i) => ({ length: height, offset: i * height, index: i })}
              onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.y / height))}
              onScroll={(e) => {
                const n = Math.round(e.nativeEvent.contentOffset.y / height);
                if (n !== index) setIndex(n);
              }}
              scrollEventThrottle={100}
              ListEmptyComponent={<Empty text="Uygun hareket yok. Filtreleri değiştirmek için aramayı aç." />}
              renderItem={({ item: e, index: i }) => {
                const fav = favorites.includes(e.id);
                const h = Math.max(110, height - (e.name.length > 25 ? 306 : 280));
                const hd = clipModel(e.id) === atlasModel ? localForm(e.id) : null;
                const playing = i === index && !panel;
                const trainer = atlasModel === 'female' ? womenForm(e.id) : formLink(e.id);
                const clip=atlasModel==='male'?remoteForm(e.id,e.formClip):undefined;
                const label =
                  atlasModel === 'female'
                    ? womenForm(e.id)
                      ? 'Kadın eğitmen'
                      : 'Kas haritası ve genel video'
                    : 'Hareket formu';
                return (
                  <View style={{ height, justifyContent: 'space-between', paddingVertical: 12 }}>
                    <View style={[U.between, { paddingHorizontal: 17 }]}>
                      <Text style={U.note}>{EQUIP[e.equipment[0]].toLocaleUpperCase('tr')}</Text>
                      <Text style={U.small}>
                        {i + 1} / {list.length}
                      </Text>
                    </View>
                    {hd && playing ? (
                      <FormPlayer
                        key={e.id + retry}
                        source={hd.source}
                        height={h - 48}
                        label={e.id==='machine_incline_press'?'1080p · Goulart · CC BY-SA':'HD 720p'}
                        retry={() => attempt((n) => n + 1)}
                      />
                    ) : playing && clip ? <FormPlayer key={e.id+retry} source={clip.url} height={h-48} label={'wger · '+clip.author+' · CC BY-SA'} retry={()=>attempt(n=>n+1)}/> : playing && trainer ? (
                      stream === e.id || (atlasModel==='male' && e.equipment.includes('smith')) ? (
                        <YoutubeForm link={trainer} height={h - 48} />
                      ) : (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={label}
                          style={U.center}
                          onPress={() => setStream(e.id)}
                        >
                          <Media ex={e} height={h} wide />
                          <View
                            style={[
                              U.row,
                              {
                                position: 'absolute',
                                bottom: 12,
                                backgroundColor: C.red,
                                paddingVertical: 11,
                                paddingHorizontal: 17,
                                borderRadius: 26,
                              },
                            ]}
                          >
                            <Text style={U.label}>▶ {label}</Text>
                          </View>
                        </Pressable>
                      )
                    ) : playing ? (
                      <FormModel ex={e} height={h - 48} />
                    ) : (
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={label}
                        style={U.center}
                        onPress={() => show(e, 'info')}
                      >
                        <Media ex={e} height={h} wide play={playing} />
                        <View
                          style={[
                            U.row,
                            {
                              position: 'absolute',
                              bottom: 10,
                              backgroundColor: C.veil,
                              paddingHorizontal: 14,
                              paddingVertical: 9,
                              borderRadius: 24,
                            },
                          ]}
                        >
                          <Text style={U.label}>▶ {label}</Text>
                        </View>
                      </Pressable>
                    )}
                    <View style={{ padding: 17, gap: 12 }}>
                      <View style={U.row}>
                        <Atlas
                          height={105}
                          heat={heatFor(e)}
                          rear={rearView(e)}
                          crop={
                            !e.primaryMuscles.some((m) =>
                              ['glutes', 'calves', 'quads', 'adductors', 'hamstrings'].includes(m),
                            )
                          }
                        />
                        <View style={U.fill}>
                          <Text style={U.small}>{e.primaryMuscles.map((m) => MUSCLE[m]).join(' · ')}</Text>
                          <Text
                            numberOfLines={3}
                            style={[
                              U.title,
                              { fontSize: e.name.length > 25 ? S.h : S.title, lineHeight: e.name.length > 25 ? 27 : 33 },
                            ]}
                          >
                            {e.name}
                          </Text>
                        </View>
                        <Action
                          name={fav ? 'heart' : 'heart-outline'}
                          color={fav ? C.red : C.white}
                          label="Favori değiştir"
                          size={30}
                          onPress={() => toggle(e)}
                        />
                      </View>
                      <View style={U.row}>
                        <Button style={U.fill} label="Detayları gör" onPress={() => show(e, 'info')} />
                        <Button label="Ekle" mode="dark" icon="add" onPress={() => show(e, 'add')} />
                        <Action name="chevron-down" label="Sonraki egzersiz" onPress={() => go((i + 1) % list.length)} />
                      </View>
                    </View>
                  </View>
                );
              }}
            />
          )}
        </View>
      ) : (
        <CatalogList
          catalog={catalog}
          choose={(e) => {
            setIndex(list.indexOf(e));
            setFeed(true);
          }}
        />
      )}
      {ex && panel === 'info' && <ExerciseGuide key={ex.id} ex={ex} close={close} add={() => setPanel('add')} />}
      <Sheet open={panel === 'add'} title="Antrenmana ekle" close={close}>
        {ex && (
          <>
            <Text style={U.heading}>{ex.name}</Text>
            <Button
              label={active ? 'Aktif antrenmana ekle' : 'Serbest antrenman başlat'}
              icon="play"
              onPress={() => launch(ex)}
            />
            <Button
              label="Yeni program oluştur"
              mode="dark"
              icon="add"
              onPress={() => {
                remember(ex);
                close();
                router.push({ pathname: '/editor', params: { selected: ex.id } });
              }}
            />
            {plan && <Text style={U.note}>PROGRAMIM • {plan.name}</Text>}
            {plan?.days.map((d) => {
              const included = d.exercises.some((e) => e.exerciseId === ex.id);
              return (
                <Button
                  key={d.id}
                  label={d.title + (included ? ' ✓' : '')}
                  mode="outline"
                  disabled={included}
                  onPress={async () => {
                    if (
                      await save({
                        ...plan,
                        days: plan.days.map((day) =>
                          day.id !== d.id ? day : { ...day, exercises: [...day.exercises, preset(ex)] },
                        ),
                      })
                    )
                      close();
                  }}
                />
              );
            })}
            {!!error && <Text style={U.danger}>{error}</Text>}
          </>
        )}
      </Sheet>
    </Page>
  );
}
