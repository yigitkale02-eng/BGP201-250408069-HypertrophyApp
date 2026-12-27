import { useState } from 'react';
import { ImageBackground, Pressable, View, Text, FlatList, ScrollView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { Action, Button, Chip, Fab, Page, Row, Sheet, TabsRow, Icon } from '../components/Ui';
import { DayCard } from '../components/PlanCards';
import { C, U, S } from '../constants/theme';
import { COUNTS, TEMPLATES } from '../utils/plans';
import { useTraining } from '../context/WorkoutContext';
import { useAuth } from '../context/AuthContext';
import type { DaysPerWeek } from '../types';
export default function ProgramsScreen() {
  const { templates } = useLocalSearchParams<{ templates?: string }>();
  const tab = templates === '1' ? 1 : 0;
  const setTab = (i: number) => router.setParams({ templates: i ? '1' : '0' });
  const [single, setSingle] = useState(false),
    [filter, setFilter] = useState<DaysPerWeek>(),
    [open, setOpen] = useState(''),
    [modal, setModal] = useState('');

  const { plan, activate, save, active, start, error } = useTraining();
  const { profile } = useAuth();
  const list = single ? TEMPLATES.filter((t) => t.count === 3) : TEMPLATES.filter((t) => !filter || t.count === filter);
  const close = () => setModal('');
  return (
    <Page
      title="Programlar"
      right={<Action name="sparkles-outline" label="KaleBot" color={C.link} onPress={() => router.push('/coach')} />}
      scroll={false}
      tabs={<TabsRow items={['Antrenmanlar', 'Örnek Programlar']} index={tab} onChange={setTab} />}
      fab={!tab ? <Fab label="Yeni antrenman" onPress={() => setModal('add')} /> : null}
    >
      {!tab ? (
        <ScrollView contentContainerStyle={[U.pad, { paddingBottom: 100 }]}>
          <ImageBackground
            source={require('../../assets/hero.png')}
            resizeMode="cover"
            imageStyle={{ width: '100%', height: '100%' }}
            style={{ backgroundColor: C.panel, borderRadius: 16, overflow: 'hidden' }}
          >
            <View style={{ minHeight: 190, padding: 17, justifyContent: 'center', alignItems: 'flex-start', gap: 12 }}>
              <Text style={[U.note, { color: C.link }]}>KALEFIT / {active ? 'AKTİF' : 'PLAN'}</Text>
              <Text style={[U.display, { maxWidth: '67%', fontSize: S.title, lineHeight: 30 }]} numberOfLines={2}>
                {active?.title ?? plan?.name ?? (plan ? 'Programım' : 'Kendi planını\noluştur')}
              </Text>
              <Button
                small
                icon={active ? 'play' : plan ? 'create-outline' : 'add'}
                label={active ? 'Devam et' : plan ? 'Düzenle' : 'Program oluştur'}
                onPress={() =>
                  active
                    ? router.push('/session')
                    : router.push({ pathname: '/editor', params: { edit: plan ? '1' : '' } })
                }
              />
            </View>
          </ImageBackground>
          {!!error && <Text style={U.danger}>{error}</Text>}
          {!plan && <Button mode="outline" label="Örnek programlara göz at" onPress={() => setTab(1)} />}
          {!!plan && (
            <>
              <View style={U.between}>
                <Text style={U.heading}>Antrenmanlar</Text>
                <Text style={U.link} onPress={() => router.push('/calendar')}>
                  Takvim
                </Text>
              </View>
              {plan.days.map((day) => (
                <DayCard
                  key={day.id}
                  day={day}
                  open={open === day.id}
                  toggle={() => setOpen(open === day.id ? '' : day.id)}
                />
              ))}
              <Text style={U.note}>KAYITLI PROGRAMLAR</Text>
              <View>
                <Row
                  title={plan.name ?? 'Programım'}
                  detail="Aktif"
                  color={C.link}
                  onPress={() => router.push('/editor?edit=1')}
                />
                {plan.library?.map((p) => (
                  <Row title={p.name ?? 'Program'} key={p.createdAt} detail="Etkinleştir" onPress={() => activate(p)} />
                ))}
              </View>
              <Button mode="quiet" label="Aktif programı sil" onPress={() => setModal('delete')} />
            </>
          )}
          <Row title="Antrenman geçmişi" icon="time-outline" onPress={() => router.push('/history')} />
        </ScrollView>
      ) : (
        <View style={U.fill}>
          <View style={{ gap: 12, padding: 16 }}>
            <View style={U.row}>
              {['Programlar', 'Antrenmanlar'].map((v, i) => (
                <Pressable
                  key={v}
                  onPress={() => setSingle(!!i)}
                  style={[
                    U.fill,
                    U.center,
                    {
                      backgroundColor: single === !!i ? C.bg : C.raised,
                      borderRadius: 24,
                      height: 39,
                      borderWidth: 1.5,
                      borderColor: single === !!i ? C.red : C.raised,
                    },
                  ]}
                >
                  <Text style={U.label}>{v}</Text>
                </Pressable>
              ))}
            </View>
            {!single && (
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={U.row}>
                <Chip icon="options-outline" text="Tümü" active={!filter} onPress={() => setFilter(undefined)} />
                {COUNTS.map((n) => (
                  <Chip key={n} text={n + ' gün'} active={n === filter} onPress={() => setFilter(n)} />
                ))}
              </ScrollView>
            )}
          </View>
          <FlatList
            showsVerticalScrollIndicator={false}
            data={list}
            contentContainerStyle={{ paddingHorizontal: 16, gap: 10, paddingBottom: 30 }}
            keyExtractor={(item) => item.name}
            renderItem={({ item: t }) => (
              <Pressable
                accessibilityRole="button"
                onPress={() =>
                  router.push({
                    pathname: '/editor',
                    params: {
                      template: t.id,
                      days: String(single ? profile.experienceProfile.daysPerWeek : t.count),
                      single: single ? '1' : '',
                    },
                  })
                }
                style={U.outline}
              >
                <View style={U.between}>
                  <Text style={[U.heading, U.fill, { color: C.link }]}>{t.title}</Text>
                  <Text style={[U.small, { backgroundColor: C.raised, padding: 6, borderRadius: 6, color: C.white }]}>
                    {single ? 1 : t.count} antrenman
                  </Text>
                </View>
                <Text style={U.small}>{t.description}</Text>
                <View style={U.between}>
                  <Text style={U.label}>Programı incele</Text>
                  <Icon name="arrow-forward" size={18} />
                </View>
              </Pressable>
            )}
          />
        </View>
      )}
      <Sheet title={modal === 'add' ? 'Yeni antrenman' : 'Programı sil'} open={!!modal} close={close}>
        {modal === 'add' ? (
          <>
            <Row
              title="Program oluştur"
              icon="add-circle-outline"
              onPress={() => {
                close();
                router.push('/editor');
              }}
            />
            <Row
              title="Serbest antrenman"
              icon="barbell-outline"
              onPress={() => {
                close();
                start({ title: 'Serbest antrenman', id: 'free', exercises: [] });
                router.push('/session');
              }}
            />
            <Row
              title="KaleBot ile planla"
              icon="sparkles-outline"
              onPress={() => {
                close();
                router.push('/coach');
              }}
            />
          </>
        ) : (
          <>
            <Text style={U.text}>Aktif program ve takvim atamaları silinsin mi? Geçmiş kayıtların korunacak.</Text>
            <Button
              label="Programı sil"
              onPress={async () => {
                const [first, ...rest] = plan?.library ?? [];
                if (await save(first ? { ...first, library: rest } : null)) close();
              }}
            />
          </>
        )}
      </Sheet>
    </Page>
  );
}
