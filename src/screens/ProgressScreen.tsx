import { useState, useCallback } from 'react';
import { Text, View, Pressable, ImageBackground } from 'react-native';
import { router, useFocusEffect } from 'expo-router';
import { useAuth } from '../context/AuthContext';
import { useTraining } from '../context/WorkoutContext';
import { C, U } from '../constants/theme';
import { numberText, fmtDate } from '../constants/labels';
import { Button, Chip, Empty, Fab, Page, Row, Sheet, TabsRow } from '../components/Ui';
import { records, symmetry } from '../utils/metrics';
import { PhotoStrip } from '../components/PhotoStrip';
import { Analysis } from '../components/Analysis';
import { asSets } from '../utils/plans';
export default function ProgressScreen() {
  const [tab, change] = useState(0),
    [about, show] = useState(false),
    [preview, set] = useState(false);
  const { profile } = useAuth(),
    { logs, plan } = useTraining();
  const [now, setNow] = useState(() => new Date());
  useFocusEffect(
    useCallback(() => {
      setNow(new Date());
    }, []),
  );
  const [scope, period] = useState(7);
  const current = logs.filter((w) => new Date(w.date).getTime() > now.getTime() - scope * 86400000);
  const best = records(logs);
  const symmetryRows = symmetry(profile.measurements ?? []);
  const score = symmetryRows.length
    ? Math.round(symmetryRows.reduce((s, r) => s + r.ratio, 0) / symmetryRows.length)
    : null;
  const weight = profile.currentWeightKg,
    fat = profile.bodyFatPercent;
  const bmi = profile.heightCm && weight ? weight / (profile.heightCm / 100) ** 2 : null;
  const cards = [
    ['Vücut ağırlığı', weight ? numberText(weight) + ' kg' : '– kg', 'weight'],
    ['BMI', bmi ? numberText(bmi) : '–', 'weight'],
    ['Yağ oranı', fat ? numberText(fat) + ' %' : '– %', 'fat'],
    ['FFMI', bmi && fat ? numberText(bmi * (1 - fat / 100)) : '–', 'fat'],
  ];
  const week = Array.from(
    { length: 12 },
    (_, i) =>
      logs.filter((l) => {
        const days = (now.getTime() - new Date(l.date).getTime()) / 86400000;
        return days >= (11 - i) * 7 && days < (12 - i) * 7;
      }).length,
  );
  return (
    <Page
      title="Gelişim"
      right={<Button label="PRO" small onPress={() => show(true)} />}
      tabs={<TabsRow items={['Vücudum', 'Kaldırışlarım']} index={tab} onChange={change} />}
      fab={
        <Fab
          label={tab ? 'Antrenman ekle' : 'Ölçüm ekle'}
          onPress={() => router.push(tab ? '/programs' : '/measurements?add=1')}
        />
      }
    >
      {tab === 0 ? (
        <>
          <View style={U.between}>
            <Text style={U.heading}>Simetri puanı</Text>
            <Text style={U.num}>{score === null ? '–' : score + ' / 100'}</Text>
          </View>
          {symmetryRows.length ? (
            symmetryRows.map((r) => (
              <View key={r.label} style={U.between}>
                <Text style={U.text}>{r.label}</Text>
                <Text style={U.label}>
                  {numberText(r.difference)} cm fark · %{r.ratio}
                </Text>
              </View>
            ))
          ) : (
            <Text style={U.small}>Aynı kayda iki kol, bacak veya baldır ölçüsünü girerek farkı görebilirsin.</Text>
          )}
          <Text style={U.small}>
            Küçük ölçünün büyük ölçüye oranı, eşleşen bölgeler için ortalanır. Bu değer antrenman performansını ölçmez.
          </Text>
          <View style={U.wrap}>
            {cards.map(([t, n, m]) => (
              <Pressable
                key={t}
                style={[U.card, { flexGrow: 1, width: '47%' }]}
                onPress={() => router.push({ pathname: '/measurements', params: { metric: m } })}
              >
                <Text style={U.small}>{t}</Text>
                <Text style={U.num}>{n}</Text>
              </Pressable>
            ))}
          </View>
          {!profile.heightCm && (
            <Text onPress={() => router.push('/profile')} style={U.small}>
              BMI ve FFMI için profilinden boyunu ekle. FFMI için ayrıca yağ oranı gerekir.
            </Text>
          )}
          <Row
            icon="resize-outline"
            title="Ölçülerim"
            detail="Grafik ve geçmiş"
            onPress={() => router.push('/measurements')}
          />
          <View style={U.card}>
            <Text style={U.heading}>Son 12 hafta</Text>
            <Text style={U.small}>Haftalık tamamlanan antrenman sayısı</Text>
            <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 80, marginRight: 45 }}>
              {week.map((n, i) => (
                <View key={i} style={[U.fill, U.center, { gap: 3 }]}>
                  <Text style={U.small}>{n}</Text>
                  <View
                    style={{
                      height: 3 + (n / Math.max(1, ...week)) * 52,
                      width: '85%',
                      borderRadius: 4,
                      backgroundColor: n ? C.red : C.border,
                    }}
                  />
                </View>
              ))}
            </View>
          </View>
          <Text style={U.heading}>İlerleme fotoğrafları</Text>
          <PhotoStrip album={now.toISOString().slice(0, 10)} />
        </>
      ) : (
        <>
          <View style={U.wrap}>
            {[7, 30, 90].map((n) => (
              <Chip
                key={n}
                text={n + ' gün'}
                active={!preview && scope === n}
                onPress={() => {
                  set(false);
                  period(n);
                }}
              />
            ))}
            {plan && <Chip text="Plan" active={preview} onPress={() => set(true)} />}
          </View>
          <Analysis
            sets={preview && plan ? asSets(plan.days) : current.flatMap((w) => w.sets)}
            preview={preview && !!plan}
          />
          <Row icon="time-outline" title="Antrenman geçmişi" onPress={() => router.push('/history')} />
          <Text style={U.heading}>Kişisel rekorlar</Text>
          {best.length ? (
            best.map((b) => (
              <View key={b.name} style={U.card}>
                <Text style={U.label}>{b.name}</Text>
                <View style={U.between}>
                  <Text style={U.num}>
                    {b.kg} kg × {b.reps}
                  </Text>
                  <Text style={U.small}>{fmtDate(b.date)}</Text>
                </View>
              </View>
            ))
          ) : (
            <Empty text="Tamamladığın setlerdeki en yüksek ağırlıklar burada görünecek." />
          )}
        </>
      )}
      <View style={{ height: 40 }} />
      <Sheet open={about} title="KaleFit Pro" close={() => show(false)}>
        <ImageBackground
          source={require('../../assets/hero.png')}
          style={{ padding: 18, height: 170, justifyContent: 'center' }}
          imageStyle={{ width: '100%', height: '100%', borderRadius: 14 }}
        >
          <Text style={[U.display, { width: '62%' }]}>Tüm özellikler açık</Text>
        </ImageBackground>
        <Text style={U.text}>Programlar, kas analizi, ölçüm geçmişi ve sağ–sol takibi ücretsiz. Abonelik gerekmez.</Text>
        <Row
          title="Örnek programlar"
          onPress={() => {
            show(false);
            router.push('/programs?templates=1');
          }}
        />
        <Row
          title="Antrenman analizi"
          onPress={() => {
            show(false);
            change(1);
          }}
        />
        <Row
          title="KaleBot"
          onPress={() => {
            show(false);
            router.push('/coach');
          }}
        />
      </Sheet>
    </Page>
  );
}
